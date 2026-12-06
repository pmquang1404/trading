import { redirect } from 'next/navigation';
import { appConfig } from '@project/config/app';
export default function Home() {
  redirect(appConfig.homePath);
}
