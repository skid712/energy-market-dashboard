import { henryHub } from "./henry-hub";
import { smpLand } from "./smp";
import { usdKrw } from "./usd-krw";
import type { Collector } from "./types";

// 매일 실행할 수집기 목록입니다. 새 지표를 추가하면 여기에 넣습니다.
export const collectors: Collector[] = [smpLand, henryHub, usdKrw];
