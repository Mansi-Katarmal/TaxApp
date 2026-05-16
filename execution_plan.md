# TaxClarity Phased Execution Plan

This execution plan breaks down the TaxClarity PRD into 9 small, manageable phases. Each phase is designed to be completed in a single session and results in a fully runnable, testable state.

## Phase 1: Project Initialization & Scaffold
**Goal:** Set up the fundamental architecture, styles, and state management.
- Initialize Vite + React project.
- Install Tailwind CSS and configure `tailwind.config.js` and `index.css`.
- Create `constants.js` and a placeholder `taxEngine.js`.
- Set up `App.jsx` with `INITIAL_STATE` and basic step navigation logic (`goNext`, `goBack`).
- **Runnable Check:** A blank screen with the correct background color and a basic Next/Back button to test step state changes.

## Phase 2: Shared UI Components & Layout Shell
**Goal:** Build the reusable UI elements and the main application wrapper.
- Implement `ProgressBar.jsx`, `ConfusedLink.jsx`, and `CommonQuestions.jsx`.
- Implement the core input components: `NumberInput.jsx` and `FrequencyInput.jsx`.
- Create `StepWrapper.jsx` to handle the sticky navbar, progress bar, and two-column layout.
- **Runnable Check:** A dummy step rendered inside `StepWrapper`, showing the navbar, progress bar, and working input fields with validation states.

## Phase 3: Core Tax Engine & Live Preview
**Goal:** Implement the complex tax math and the sticky right-hand summary panel.
- Fully implement `taxEngine.js` (applySlabs, calculateGrossIncome, calculateOldRegimeTax, calculateNewRegimeTax, compareRegimes).
- Implement `TaxPreviewPanel.jsx` (the sticky right column with regime toggle).
- **Runnable Check:** The right-column preview panel is visible in `StepWrapper`. Injecting hardcoded data in `App.jsx` correctly calculates and displays tax in the panel.

## Phase 4: Onboarding & Salary Steps (S01 - S04)
**Goal:** Build the initial user flow and salary inputs.
- Implement `S01_Landing.jsx` (Hero section, features).
- Implement `S02_FinancialYear.jsx` and `S03_AgeGroup.jsx`.
- Implement `S04_SalaryDetails.jsx` (Take-home, basic, bonus logic).
- **Runnable Check:** User can navigate from Landing -> FY -> Age -> Salary. Entering salary dynamically updates the right-hand `TaxPreviewPanel` in real-time.

## Phase 5: Income & Deductions (S05 - S08)
**Goal:** Capture secondary income sources and basic allowances.
- Implement `S05_SalaryComponents.jsx` (HRA, Prof Tax, Employer NPS).
- Implement `S06_OtherIncome.jsx` (FD and Savings interest).
- Implement `S07_PaysRent.jsx` and `S08_RentDetails.jsx`.
- **Runnable Check:** User can enter all salary components, other income, and rent details. Live preview updates accurately with HRA exemptions and standard deductions.

## Phase 6: Investments & Insurance (S09 - S10)
**Goal:** Implement the complex 80C and 80D deduction screens.
- Implement `S09_TaxSavingInvestments.jsx` (80C list with frequency toggles, Personal NPS).
- Implement `S10_HealthInsurance.jsx` (80D custom cards with self/parent logic).
- **Runnable Check:** User can toggle investments and insurance. The live preview dynamically reflects 80C and 80D deductions specifically in the Old Regime column.

## Phase 7: Final Inputs & Calculation Animation (S11 - S13)
**Goal:** Wrap up user inputs and implement the transition screen.
- Implement `S11_HomeLoan.jsx` (Section 24b logic).
- Implement `S12_TDS.jsx` (Employer/Bank TDS).
- Implement `S13_Calculating.jsx` (Crunching animation screen).
- **Runnable Check:** User finishes all inputs, clicks the green "Calculate My Tax" button, sees the 3-second animation sequence, and lands on a dummy Results page.

## Phase 8: Results Page - Verdict & Summary (S14 Part 1)
**Goal:** Show the user the primary outcome of their calculation.
- Implement the `S14_Results.jsx` main layout shell.
- Implement `SectionA_Verdict.jsx` (Dynamic winner message and colored background).
- Implement `SectionB_TaxSummary.jsx` (Side-by-side cards, TDS refund/payable status).
- **Runnable Check:** Reaching S14 shows the final verdict, total savings, and TDS status, along with working "Start Over" and "Go back and edit" buttons.

## Phase 9: Results Page - Breakdown & Polish (S14 Part 2)
**Goal:** Add detailed explanations and finalize the application.
- Implement `SectionC_DetailedBreakdown.jsx` (Collapsible slab table and side-by-side comparison).
- Implement `SectionD_Education.jsx` (How it was calculated breakdown).
- Implement `SectionE_NextSteps.jsx` (Dynamic suggestions).
- Final UX polish and review against PRD.
- **Runnable Check:** The entire application is complete, fully functional, and matches the PRD specification exactly.
