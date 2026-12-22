import { demoDataSource } from "@/lib/data/demo-source";
import type { EventDataSource } from "@/lib/data/source";

/** The data source used by every page. Only the demo implementation is included. */
export const dataSource: EventDataSource = demoDataSource;
