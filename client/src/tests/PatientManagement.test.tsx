import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { PreferencesProvider } from "@/context/PreferencesContext";
import { ToastProvider } from "@/context/ToastContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { patientService } from "@/services/patientService";
import type { DashboardStats, Patient } from "@/types/patient";
import { getTodayIsoDate } from "@/validations/patientSchema";

vi.mock("@/services/patientService", () => ({
  patientService: {
    listPatients: vi.fn(),
    getPatient: vi.fn(),
    createPatient: vi.fn(),
    updatePatient: vi.fn(),
    dischargePatient: vi.fn(),
    deletePatient: vi.fn(),
    getDashboardStats: vi.fn(),
    getHealth: vi.fn(),
    getSettings: vi.fn(),
    updateSettings: vi.fn(),
  },
}));

const mockedService = vi.mocked(patientService);

const today = getTodayIsoDate();

const samplePatients: Patient[] = [
  {
    id: "675f00000000000000000001",
    name: "Rahul Sharma",
    age: 35,
    gender: "Male",
    ward: "ICU",
    department: "Cardiology",
    doctor: "Dr. Amit Sharma",
    admission_date: today,
    status: "Admitted",
    created_at: `${today}T09:00:00Z`,
    updated_at: `${today}T09:00:00Z`,
  },
  {
    id: "675f00000000000000000002",
    name: "Meenakshi Nair",
    age: 62,
    gender: "Female",
    ward: "Private Ward",
    department: "Neurology",
    doctor: "Dr. Meera Iyer",
    admission_date: today,
    status: "Discharged",
    created_at: `${today}T08:00:00Z`,
    updated_at: `${today}T10:00:00Z`,
  },
];

const sampleStats: DashboardStats = {
  total_patients: 2,
  currently_admitted: 1,
  discharged_patients: 1,
  todays_admissions: 2,
  ward_distribution: [
    { label: "ICU", total: 1, admitted: 1, discharged: 0 },
    { label: "Private Ward", total: 1, admitted: 0, discharged: 1 },
  ],
  department_distribution: [
    { label: "Cardiology", total: 1, admitted: 1, discharged: 0 },
    { label: "Neurology", total: 1, admitted: 0, discharged: 1 },
  ],
  recent_patients: samplePatients,
  recent_admissions: [samplePatients[0]],
};

function renderApp(initialEntries: string[] = ["/"]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <AppRoutes />
          </MemoryRouter>
        </ToastProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}

describe("DScribe Patient Admission Management System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedService.getDashboardStats.mockResolvedValue(sampleStats);
    mockedService.listPatients.mockResolvedValue({
      items: samplePatients,
      total: 2,
      page: 1,
      limit: 10,
      total_pages: 1,
      summary: {
        total_patients: 2,
        admitted_count: 1,
        discharged_count: 1,
      },
    });
    mockedService.getPatient.mockResolvedValue(samplePatients[0]);
    mockedService.getHealth.mockResolvedValue({
      status: "healthy",
      database: "connected",
      database_name: "patient_admission_db",
    });
    mockedService.getSettings.mockResolvedValue({
      default_page_size: 10,
      table_density: "comfortable",
      sidebar_collapsed: false,
      theme_preference: "system",
      updated_at: `${today}T00:00:00Z`,
    });
    mockedService.updateSettings.mockImplementation(async (payload) => ({
      ...payload,
      updated_at: `${today}T00:00:00Z`,
    }));
  });

  it("renders dashboard with real API statistics and distribution sections", async () => {
    renderApp(["/"]);

    expect(
      await screen.findByRole("heading", { name: /Admissions Dashboard/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Currently Admitted")).toBeInTheDocument();
    expect(screen.getByText("Ward-wise Patient Distribution")).toBeInTheDocument();
    expect(screen.getByText("Department-wise Patient Distribution")).toBeInTheDocument();
    expect(screen.getAllByText("Rahul Sharma").length).toBeGreaterThan(0);
  });

  it("validates Add Patient form fields (required, invalid name, invalid age, future date) and submits valid data", async () => {
    const user = userEvent.setup();
    mockedService.createPatient.mockResolvedValue({
      ...samplePatients[0],
      id: "675f00000000000000000099",
      name: "Ananya Roy",
    });

    renderApp(["/patients/new"]);

    // 1. Submit empty form -> required validation errors
    const submitBtn = await screen.findByRole("button", { name: /Admit Patient/i });
    await user.click(submitBtn);

    expect(await screen.findByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByText("Age is required.")).toBeInTheDocument();
    expect(screen.getByText("Please select a gender.")).toBeInTheDocument();

    // 2. Invalid name (numbers/special chars)
    const nameInput = screen.getByLabelText(/Full Name/i);
    await user.type(nameInput, "Rahul123!");
    await user.tab();
    expect(
      await screen.findByText(
        "Full name must contain only alphabetic characters and spaces."
      )
    ).toBeInTheDocument();

    // 3. Invalid age (> 120)
    const ageInput = screen.getByLabelText(/Age \(Years\)/i);
    await user.type(ageInput, "135");
    await user.tab();
    expect(
      await screen.findByText("Age must not exceed 120.")
    ).toBeInTheDocument();

    // 4. Future date
    const futureDate = "2099-01-01";
    const dateInput = screen.getByLabelText(/Admission Date/i);
    await user.clear(dateInput);
    await user.type(dateInput, futureDate);
    await user.tab();
    expect(
      await screen.findByText("Admission date cannot be in the future.")
    ).toBeInTheDocument();

    // 5. Fix all fields & verify department filters doctor dropdown
    await user.clear(nameInput);
    await user.type(nameInput, "Ananya Roy");
    await user.clear(ageInput);
    await user.type(ageInput, "29");
    await user.selectOptions(screen.getByLabelText(/Gender/i), "Female");
    await user.selectOptions(screen.getByLabelText(/Ward/i), "Private Ward");
    await user.selectOptions(screen.getByLabelText(/Department/i), "Neurology");

    const doctorSelect = screen.getByLabelText(/Attending Doctor/i);
    expect(within(doctorSelect).getByText("Dr. Meera Iyer")).toBeInTheDocument();
    expect(
      within(doctorSelect).queryByText("Dr. Amit Sharma")
    ).not.toBeInTheDocument();

    await user.selectOptions(doctorSelect, "Dr. Meera Iyer");
    await user.clear(dateInput);
    await user.type(dateInput, today);

    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockedService.createPatient).toHaveBeenCalledWith({
        name: "Ananya Roy",
        age: 29,
        gender: "Female",
        ward: "Private Ward",
        department: "Neurology",
        doctor: "Dr. Meera Iyer",
        admission_date: today,
        status: "Admitted",
      });
    });

    // Navigates to Patient Management after successful creation
    expect(
      await screen.findByRole("heading", { name: /Patient Management/i })
    ).toBeInTheDocument();
  });

  it("supports search, combined filters, discharge confirmation, and delete confirmation on Patient Management", async () => {
    const user = userEvent.setup();
    mockedService.dischargePatient.mockResolvedValue({
      ...samplePatients[0],
      status: "Discharged",
    });
    mockedService.deletePatient.mockResolvedValue({
      deleted_id: samplePatients[1].id,
    });

    renderApp(["/patients"]);

    expect(
      await screen.findByRole("heading", { name: /Patient Management/i })
    ).toBeInTheDocument();
    expect((await screen.findAllByText("Rahul Sharma")).length).toBeGreaterThan(0);

    // Search + clear search
    const searchBox = screen.getByPlaceholderText(/Search by patient name/i);
    await user.type(searchBox, "Rahul");

    await waitFor(() => {
      expect(mockedService.listPatients).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Rahul" })
      );
    });

    await user.click(screen.getByRole("button", { name: /Clear search/i }));
    expect(searchBox).toHaveValue("");

    // Combined filters (Ward + Department + Status)
    await user.selectOptions(screen.getByLabelText(/^Ward$/i), "ICU");
    await user.selectOptions(screen.getByLabelText(/^Department$/i), "Cardiology");
    await user.selectOptions(screen.getByLabelText(/^Status$/i), "Admitted");

    await waitFor(() => {
      expect(mockedService.listPatients).toHaveBeenCalledWith(
        expect.objectContaining({
          ward: "ICU",
          department: "Cardiology",
          status: "Admitted",
        })
      );
    });

    // Clear all filters
    await user.click(screen.getByRole("button", { name: /Clear Filters/i }));

    // Discharge confirmation
    const dischargeBtn = screen.getByRole("button", {
      name: /Mark Rahul Sharma as Discharged/i,
    });
    await user.click(dischargeBtn);

    const dischargeDialog = screen.getByRole("dialog", {
      name: /Discharge Patient\?/i,
    });
    expect(dischargeDialog).toHaveAttribute("open");
    await user.click(
      within(dischargeDialog).getByRole("button", { name: /Confirm Discharge/i })
    );

    await waitFor(() => {
      expect(mockedService.dischargePatient).toHaveBeenCalledWith(
        samplePatients[0].id
      );
    });

    // Delete confirmation
    const [deleteBtn] = screen.getAllByRole("button", {
      name: /Delete Meenakshi Nair/i,
    });
    await user.click(deleteBtn);

    const deleteDialog = screen.getByRole("dialog", {
      name: /Delete Patient Record\?/i,
    });
    expect(deleteDialog).toHaveAttribute("open");
    await user.click(
      within(deleteDialog).getByRole("button", { name: /Delete Patient/i })
    );

    await waitFor(() => {
      expect(mockedService.deletePatient).toHaveBeenCalledWith(
        samplePatients[1].id
      );
    });
  });

  it("prepopulates Edit Patient form and saves updated values", async () => {
    const user = userEvent.setup();
    mockedService.updatePatient.mockResolvedValue({
      ...samplePatients[0],
      name: "Rahul Kumar Sharma",
      age: 36,
    });

    renderApp([`/patients/${samplePatients[0].id}/edit`]);

    const nameField = await screen.findByLabelText(/Full Name/i);
    expect(nameField).toHaveValue("Rahul Sharma");
    expect(screen.getByLabelText(/Age \(Years\)/i)).toHaveValue(35);

    await user.clear(nameField);
    await user.type(nameField, "Rahul Kumar Sharma");
    await user.click(screen.getByRole("button", { name: /Save Changes/i }));

    await waitFor(() => {
      expect(mockedService.updatePatient).toHaveBeenCalledWith(
        samplePatients[0].id,
        expect.objectContaining({
          name: "Rahul Kumar Sharma",
          age: 35,
          ward: "ICU",
          department: "Cardiology",
          doctor: "Dr. Amit Sharma",
        })
      );
    });
  });

  it("toggles color theme and opens/closes the left sidebar via navbar and sidebar icons", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");

    renderApp(["/"]);

    expect(
      await screen.findByRole("heading", { name: /Admissions Dashboard/i })
    ).toBeInTheDocument();

    // Theme toggler
    const themeBtn = screen.getByRole("button", { name: /Switch to dark mode/i });
    await user.click(themeBtn);
    expect(document.documentElement).toHaveClass("dark");
    expect(
      screen.getByRole("button", { name: /Switch to light mode/i })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Switch to light mode/i })
    );
    expect(document.documentElement).not.toHaveClass("dark");

    // Left sidebar close & open icons
    const closeSidebarBtns = screen.getAllByRole("button", {
      name: /Close left sidebar/i,
    });
    await user.click(closeSidebarBtns[0]);

    const openSidebarBtns = screen.getAllByRole("button", {
      name: /Open left sidebar/i,
    });
    expect(openSidebarBtns.length).toBeGreaterThan(0);

    await user.click(openSidebarBtns[0]);
    expect(
      screen.getAllByRole("button", { name: /Close left sidebar/i }).length
    ).toBeGreaterThan(0);
  });
});
