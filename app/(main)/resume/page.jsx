import { getResume } from "@/actions/resume";
import ResumeWorkspace from "./_components/resume-workspace";

export default async function ResumePage() {
  const resume = await getResume();

  return (
    <div className="container mx-auto py-6">
      <ResumeWorkspace initialContent={resume?.content} />
    </div>
  );
}
