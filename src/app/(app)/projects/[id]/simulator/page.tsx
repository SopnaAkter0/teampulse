import { Simulator } from "@/components/simulator";
import { EmptyState, ProjectHero } from "@/components/ui";
import { getProject, requireUser, scenarioDelays, toEngine } from "@/lib/dal";
import { toDateInput } from "@/lib/engine";

// Reads the session on every request, so navigation waits on the server.
export const instant = false;

export const metadata = { title: "What-if simulator" };

export default async function SimulatorPage({ params, searchParams }: PageProps<"/projects/[id]/simulator">) {
  const { id } = await params;
  const { scenario } = await searchParams;
  const user = await requireUser();
  const project = await getProject(user.id, id);
  const { tasks, deps } = toEngine(project);
  const fromScenario = project.scenarios.find((s) => s.id === scenario);

  return (
    <>
      {tasks.length === 0 ? (
        <>
        <ProjectHero crumb={<>Projects / {project.name}</>} title="What if it slips?" subtitle="Delay any task and watch the ripple. Nothing is saved until you save a scenario." />
        <EmptyState title="Add tasks first">
          <p className="m-0 text-sm text-muted">The simulator needs a plan to work with.</p>
        </EmptyState>
        </>
      ) : (
        <Simulator
          projectId={project.id}
          projectName={project.name}
          startDate={toDateInput(project.startDate)}
          tasks={tasks}
          deps={deps}
          initialDelays={fromScenario ? scenarioDelays(fromScenario) : {}}
          initialName={fromScenario ? `${fromScenario.name} (copy)` : ""}
        />
      )}
    </>
  );
}
