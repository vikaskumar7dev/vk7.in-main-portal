import { auth, signIn, signOut } from "../../../auth";
import ProjectImporter from "@/components/ProjectImporter";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-24">
        <h1 className="text-4xl font-bold mb-8">Projects Dashboard</h1>
        <p className="mb-4 text-neutral-500 dark:text-neutral-400">You need to sign in with GitHub to manage your projects.</p>
        <form
          action={async () => {
            "use server"
            await signIn("github")
          }}
        >
          <button type="submit" className="px-4 py-2 bg-neutral-900 text-white dark:bg-white dark:text-black rounded-md transition-colors">
            Sign in with GitHub
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Projects Dashboard</h1>
        <div className="flex items-center gap-4">
          <span>Signed in as {session.user?.name}</span>
          <form
            action={async () => {
              "use server"
              await signOut()
            }}
          >
            <button type="submit" className="px-4 py-2 border border-neutral-300 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
              Sign out
            </button>
          </form>
        </div>
      </div>
      
      <p className="text-neutral-500 mb-8">Import your GitHub repositories into your portfolio.</p>
      
      <ProjectImporter />
    </div>
  );
}
