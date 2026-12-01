import TaskBoard from '@/components/TaskBoard';
import { getAmplifyOutputs } from '@/lib/get-amplify-outputs';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const outputs = getAmplifyOutputs();
  return <TaskBoard outputs={outputs} />;
}
