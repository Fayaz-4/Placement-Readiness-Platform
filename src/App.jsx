import {
  BarChart3,
  BookOpen,
  ChartColumnBig,
  CircleUserRound,
  Code2,
  FileCheck2,
  LayoutDashboard,
  Video
} from "lucide-react";
import { NavLink, Navigate, Outlet, Route, Routes, useNavigate } from "react-router-dom";
import { Card, CardContent } from "./components/ui/card";
import DashboardPage from "./pages/DashboardPage";
import HistoryPage from "./pages/HistoryPage";
import PracticePage from "./pages/PracticePage";
import ResultsPage from "./pages/ResultsPage";
import ShipGatePage from "./pages/ShipGatePage";
import TestChecklistPage from "./pages/TestChecklistPage";

const primaryColor = "hsl(245 58% 51%)";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-6xl px-6 pb-16 pt-20">
        <section className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl font-bold tracking-tight text-slate-950 md:text-6xl">Ace Your Placement</h1>
          <p className="mt-6 text-lg text-slate-600">
            Practice, assess, and prepare for your dream job
          </p>
          <button
            type="button"
            onClick={() => navigate("/app/dashboard")}
            className="mt-10 rounded-lg px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: primaryColor }}
          >
            Get Started
          </button>
        </section>

        <section className="mt-20 grid gap-6 md:grid-cols-3">
          <FeatureCard
            icon={<Code2 className="h-6 w-6" />}
            title="Practice Problems"
            description="Sharpen fundamentals with topic-wise coding and aptitude challenges."
          />
          <FeatureCard
            icon={<Video className="h-6 w-6" />}
            title="Mock Interviews"
            description="Simulate real interview rounds and improve communication confidence."
          />
          <FeatureCard
            icon={<ChartColumnBig className="h-6 w-6" />}
            title="Track Progress"
            description="Measure growth with clear progress insights and readiness milestones."
          />
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6">
        <p className="text-center text-sm text-slate-500">
          {"\u00A9"} {new Date().getFullYear()} Placement Readiness Platform. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 inline-flex rounded-lg bg-slate-100 p-2 text-slate-700">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </article>
  );
}

const navItems = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/practice", label: "Practice", icon: BookOpen },
  { to: "/app/assessments", label: "Assessments", icon: FileCheck2 },
  { to: "/app/resources", label: "Resources", icon: BarChart3 },
  { to: "/app/profile", label: "Profile", icon: CircleUserRound }
];

function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="w-72 border-r border-slate-200 bg-white p-5">
        <p className="mb-6 text-lg font-semibold text-slate-900">Placement Prep</p>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive ? "text-white" : "text-slate-700 hover:bg-slate-100"
                  }`
                }
                style={({ isActive }) => (isActive ? { backgroundColor: primaryColor } : undefined)}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4">
          <h1 className="text-xl font-semibold text-slate-900">Placement Prep</h1>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-600">
            U
          </div>
        </header>

        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function PagePlaceholder({ title }) {
  return (
    <Card>
      <CardContent className="p-8">
        <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
        <p className="mt-3 text-slate-600">This is a placeholder page for {title.toLowerCase()}.</p>
      </CardContent>
    </Card>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="assessments" element={<ResultsPage />} />
        <Route path="resources" element={<HistoryPage />} />
        <Route path="profile" element={<PagePlaceholder title="Profile" />} />
      </Route>
      <Route path="/results" element={<DashboardLayout />}>
        <Route index element={<ResultsPage />} />
      </Route>
      <Route path="/prp" element={<DashboardLayout />}>
        <Route path="07-test" element={<TestChecklistPage />} />
        <Route path="08-ship" element={<ShipGatePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

