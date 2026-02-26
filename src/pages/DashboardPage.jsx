import { ResponsiveContainer, PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

const primaryColor = "hsl(245 58% 51%)";

const skillData = [
  { skill: "DSA", score: 75 },
  { skill: "System Design", score: 60 },
  { skill: "Communication", score: 80 },
  { skill: "Resume", score: 85 },
  { skill: "Aptitude", score: 70 }
];

const activityDays = [
  { label: "Mon", active: true },
  { label: "Tue", active: true },
  { label: "Wed", active: false },
  { label: "Thu", active: true },
  { label: "Fri", active: true },
  { label: "Sat", active: false },
  { label: "Sun", active: true }
];

const assessments = [
  { title: "DSA Mock Test", time: "Tomorrow, 10:00 AM" },
  { title: "System Design Review", time: "Wed, 2:00 PM" },
  { title: "HR Interview Prep", time: "Friday, 11:00 AM" }
];

function DashboardPage() {
  const score = 72;
  const maxScore = 100;
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (score / maxScore) * circumference;
  const practiceProgress = (3 / 10) * 100;
  const weeklyProgress = (12 / 20) * 100;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Overall Readiness</CardTitle>
          <CardDescription>Your current performance snapshot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center">
            <div className="relative h-48 w-48">
              <svg className="h-48 w-48 -rotate-90" viewBox="0 0 180 180" aria-label="Readiness score indicator">
                <circle cx="90" cy="90" r={radius} className="stroke-slate-200" strokeWidth="14" fill="none" />
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  strokeWidth="14"
                  fill="none"
                  strokeLinecap="round"
                  className="readiness-progress stroke-primary"
                  style={{
                    strokeDasharray: `${circumference} ${circumference}`,
                    "--circle-circumference": circumference,
                    "--circle-target": progressOffset
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-slate-900">{score}/100</span>
                <span className="text-sm font-medium text-slate-500">Readiness Score</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skill Breakdown</CardTitle>
          <CardDescription>Strength distribution across key placement skills</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#334155", fontSize: 12 }} />
                <Radar dataKey="score" stroke={primaryColor} fill={primaryColor} fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Continue Practice</CardTitle>
          <CardDescription>Resume your latest practice track</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="text-sm text-slate-500">Last Topic</p>
            <p className="text-xl font-semibold text-slate-900">Dynamic Programming</p>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
              <span>Progress</span>
              <span>3/10 completed</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200">
              <div className="h-2.5 rounded-full bg-primary transition-all duration-500" style={{ width: `${practiceProgress}%` }} />
            </div>
          </div>
          <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90">
            Continue
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Goals</CardTitle>
          <CardDescription>Problems Solved: 12/20 this week</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="h-2.5 w-full rounded-full bg-slate-200">
            <div className="h-2.5 rounded-full bg-primary transition-all duration-500" style={{ width: `${weeklyProgress}%` }} />
          </div>
          <div className="flex items-center justify-between gap-2">
            {activityDays.map((day) => (
              <div key={day.label} className="flex flex-col items-center gap-2">
                <div className={`h-7 w-7 rounded-full border ${day.active ? "border-primary bg-primary" : "border-slate-300 bg-slate-100"}`} />
                <span className="text-xs text-slate-500">{day.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Upcoming Assessments</CardTitle>
          <CardDescription>Your scheduled preparation checkpoints</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {assessments.map((item) => (
              <li key={item.title} className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
                <span className="font-medium text-slate-900">{item.title}</span>
                <span className="text-sm text-slate-600">{item.time}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardPage;
