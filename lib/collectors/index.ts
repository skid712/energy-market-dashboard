import { henryHub } from "./henry-hub";
import { usdKrw } from "./usd-krw";
import type { Collector } from "./types";

// 매일 실행할 수집기 목록입니다. 새 지표를 추가하면 여기에 넣습니다.
// SMP(전력거래소)는 신청한 공공데이터포털 API 형식을 확인한 뒤 추가합니다.
export const collectors: Collector[] = [henryHub, usdKrw];
