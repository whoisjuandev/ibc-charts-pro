import type {SongDetails, SongSummary} from "@/lib/db/repository";

export type {SongDetails, SongSummary};

export type SaveResult = (song: SongDetails) => void;
