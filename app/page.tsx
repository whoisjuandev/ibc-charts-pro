import {listSongs} from "@/lib/db/repository";
import {ChartStudio} from "@/components/ChartStudio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function HomePage() {
  return <ChartStudio initialSongs={listSongs()} />;
}
