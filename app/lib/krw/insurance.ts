// 4대보험 월 보험료 (직장가입자, 2026·2027년 요율)
// 기준: 4대사회보험 정보연계센터 보험료 모의계산 (4insure.or.kr), 보건복지부 보도자료
// 매년 바뀌므로 아래 값과 RATES_AS_OF 를 함께 고친다.
import { floorTo } from './money.ts';

/** 요율 적용 연도. 미리 배포해 두어도 사용자 브라우저에서 2027년 1월 1일 0시(한국 시간)부터 새 요율로 계산한다. */
export const RATE_YEAR =
	new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) >= '2027-01-01'
		? 2027
		: 2026;
const y2027 = RATE_YEAR === 2027;

export const RATES_AS_OF = y2027 ? '2027년 1월' : '2026년 7월';

/** 국민연금 근로자·사업주 각 몫: 2026년 4.75%(전체 9.5%), 2027년 5%(전체 10%, 2025년 연금개혁법) */
export const PENSION_RATE = y2027 ? 0.05 : 0.0475;
/** 국민연금 기준소득월액 상·하한 (2026.7 ~ 2027.6) */
export const PENSION_MIN = 410000;
export const PENSION_MAX = 6590000;
/** 건강보험 7.19% (각 3.595%), 2026년, 2027년 동결 (2026-09-08 건강보험정책심의위원회) */
export const HEALTH_RATE = 0.03595;
/** 건강보험료 근로자 부담 상·하한 (2026년, 전체 9,183,480원·20,160원의 절반)
 * [확인 필요] 2027년 상·하한액은 아직 고시 전. 고시되면 2027년 값으로 나눈다. */
export const HEALTH_MAX = 4591740;
export const HEALTH_MIN = 10080;
/** 장기요양보험료율(%): 2026년 0.9448%, 2027년 0.9994% (2026-10-30 장기요양위원회) */
export const CARE_RATE = y2027 ? 0.9994 : 0.9448;
/** 장기요양보험 = 건강보험료 × (장기요양보험료율 ÷ 7.19%) */
export const CARE_RATIO = CARE_RATE / 7.19;
/** 고용보험 실업급여 1.8% (각 0.9%)
 * [확인 필요] 2027년 2.0%(각 1.0%) 인상 정부안이 입법예고됨(2026-09). 시행령 공포·시행일이 확정되면 고친다. */
export const EMPLOYMENT_RATE = 0.009;
/** 사업주만 내는 고용안정·직업능력개발 (기업 규모별) */
export const STABILITY_RATES = [
	{ label: '150인 미만', rate: 0.0025 },
	{ label: '150인 이상 우선지원대상', rate: 0.0045 },
	{ label: '150인 이상 1,000인 미만', rate: 0.0065 },
	{ label: '1,000인 이상·국가기관', rate: 0.0085 },
];

export interface InsuranceResult {
	pension: number;
	health: number;
	care: number;
	employment: number;
	/** 근로자 부담 합계 */
	total: number;
	/** 사업주 부담 고용안정·직업능력개발 */
	stability: number;
	/** 사업주 부담 합계 (산재보험 제외) */
	employer: number;
	/** 국민연금 계산에 쓴 기준소득월액 */
	pensionBase: number;
}

/**
 * @param monthlyPay 비과세를 뺀 월 보수 (원)
 * @param stabilityRate 사업주 고용안정·직업능력개발 요율 (기본 150인 미만 0.25%)
 * 각 보험료는 10원 미만 버림 (공식 예시: 보수 200만 원 → 건강 71,900원, 장기요양 9,440원).
 * 국민연금 기준소득월액은 천원 미만 버림.
 */
export function insurance(
	monthlyPay: number,
	stabilityRate = STABILITY_RATES[0]!.rate,
): InsuranceResult {
	const pay = Math.max(0, monthlyPay);
	const pensionBase = floorTo(
		Math.min(Math.max(pay, PENSION_MIN), PENSION_MAX),
		1000,
	);
	const pension = pay ? floorTo(pensionBase * PENSION_RATE, 10) : 0;
	const health = pay
		? Math.min(
				Math.max(
					floorTo(pay * HEALTH_RATE, 10),
					HEALTH_MIN,
				),
				HEALTH_MAX,
			)
		: 0;
	const care = floorTo(health * CARE_RATIO, 10);
	const employment = floorTo(pay * EMPLOYMENT_RATE, 10);
	const total = pension + health + care + employment;
	const stability = floorTo(pay * stabilityRate, 10);
	return {
		pension,
		health,
		care,
		employment,
		total,
		stability,
		employer: total + stability,
		pensionBase,
	};
}
