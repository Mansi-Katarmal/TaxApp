/**
 * taxEngine.js — Complete tax calculation engine for FY 2025-26
 */

import {
  STANDARD_DEDUCTION_NEW, STANDARD_DEDUCTION_OLD,
  PROF_TAX_CAP, EMPLOYER_NPS_PCT_OF_BASIC,
  CAP_80C, CAP_80CCD1B,
  CAP_80D_SELF_BELOW60, CAP_80D_SELF_ABOVE60,
  CAP_80D_PARENTS_BELOW60, CAP_80D_PARENTS_ABOVE60,
  CAP_24B, CAP_80TTA, CAP_80TTB,
  REBATE_87A_NEW_INCOME_LIMIT, REBATE_87A_NEW_MAX,
  MARGINAL_RELIEF_THRESHOLD,
  REBATE_87A_OLD_INCOME_LIMIT, REBATE_87A_OLD_MAX,
  CESS_RATE,
  HRA_METRO_PCT, HRA_NONMETRO_PCT,
  NEW_REGIME_SLABS,
  OLD_REGIME_SLABS_BELOW60,
  OLD_REGIME_SLABS_SENIOR,
  OLD_REGIME_SLABS_SUPER_SENIOR,
} from './constants.js'

// ─── Helper ──────────────────────────────────────────────────────────────────

function n(val) {
  const num = Number(val)
  return isNaN(num) ? 0 : num
}

// ─── applySlabs ───────────────────────────────────────────────────────────────

export function applySlabs(income, slabs) {
  if (income <= 0) return 0
  let tax = 0, prev = 0
  for (const { upTo, rate } of slabs) {
    if (upTo === null) { tax += (income - prev) * rate; break }
    if (income <= upTo) { tax += (income - prev) * rate; break }
    tax += (upTo - prev) * rate
    prev = upTo
  }
  return Math.round(tax)
}

// ─── calculateGrossIncome ─────────────────────────────────────────────────────

export function calculateGrossIncome(data) {
  const takeHome = n(data.takeHomeSalaryMonthly) * 12
  const bonus    = (data.hasBonus && n(data.bonus) > 0) ? n(data.bonus) : 0
  const fdInt    = (data.hasOtherIncome && n(data.fdInterest) > 0) ? n(data.fdInterest) : 0
  const savInt   = (data.hasOtherIncome && n(data.savingsInterest) > 0) ? n(data.savingsInterest) : 0
  // HRA monthly is NOT added — it's already part of take-home
  return takeHome + bonus + fdInt + savInt
}

// ─── calculateHRAExemption ────────────────────────────────────────────────────

export function calculateHRAExemption(data) {
  if (!data.paysRent || !data.hasHRA || !(n(data.hraMonthly) > 0)) return 0
  const annualHRA     = n(data.hraMonthly) * 12
  const annualBasic   = n(data.basicSalaryMonthly) * 12
  const annualRent    = n(data.monthlyRent) * 12
  const hraPct        = data.cityType === 'metro' ? HRA_METRO_PCT : HRA_NONMETRO_PCT
  const cond1 = annualHRA
  const cond2 = hraPct * annualBasic
  const cond3 = annualRent - 0.10 * annualBasic
  return Math.max(0, Math.min(cond1, cond2, cond3))
}

// ─── calculateNewRegimeTax ────────────────────────────────────────────────────

export function calculateNewRegimeTax(data) {
  const grossIncome   = calculateGrossIncome(data)
  const annualBasic   = n(data.basicSalaryMonthly) * 12
  const employerNPS   = data.hasEmployerNPS
    ? Math.min(n(data.employerNPS), EMPLOYER_NPS_PCT_OF_BASIC * annualBasic)
    : 0
  const standardDeduction = STANDARD_DEDUCTION_NEW
  const taxableIncome = Math.max(0, grossIncome - standardDeduction - employerNPS)

  const slabTax = applySlabs(taxableIncome, NEW_REGIME_SLABS)

  // 87A rebate: if taxableIncome ≤ 12L, rebate = min(slabTax, 60K)
  const rebate = taxableIncome <= REBATE_87A_NEW_INCOME_LIMIT
    ? Math.min(slabTax, REBATE_87A_NEW_MAX)
    : 0

  const taxAfterRebate = Math.max(0, slabTax - rebate)

  // Marginal relief: near 12L boundary
  // If taxableIncome > 12L and tax > income above 12L
  const excess = taxableIncome - MARGINAL_RELIEF_THRESHOLD
  const marginalRelief = (taxableIncome > MARGINAL_RELIEF_THRESHOLD && rebate === 0 && taxAfterRebate > excess)
    ? taxAfterRebate - excess
    : 0

  const taxAfterMarginal = Math.max(0, taxAfterRebate - marginalRelief)
  const cess     = Math.round(taxAfterMarginal * CESS_RATE)
  const totalTax = taxAfterMarginal + cess

  return {
    grossIncome,
    taxableIncome,
    standardDeduction,
    professionalTaxDeduction: 0,       // not available in new regime
    hraExemption: 0,                   // not available in new regime
    deduction80C: 0,                   // not available in new regime
    deduction80D: 0,                   // not available in new regime
    deductionPersonalNPS: 0,           // not available in new regime
    employerNPSDeduction: employerNPS,
    deductionHomeLoanInterest: 0,      // not available in new regime
    deduction80TTA_TTB: 0,             // not available in new regime
    slabTax,
    rebate,
    marginalRelief,
    cess,
    totalTax,
  }
}

// ─── calculateOldRegimeTax ────────────────────────────────────────────────────

export function calculateOldRegimeTax(data) {
  const grossIncome = calculateGrossIncome(data)
  const annualBasic = n(data.basicSalaryMonthly) * 12
  const isSuperSenior = data.ageGroup === 'superSenior'

  // Standard deduction
  const standardDeduction = STANDARD_DEDUCTION_OLD

  // Professional tax (capped at 2,500)
  const professionalTaxDeduction = data.hasProfTax
    ? Math.min(n(data.professionalTax), PROF_TAX_CAP)
    : 0

  // HRA exemption
  const hraExemption = calculateHRAExemption(data)

  // 80C
  const total80C = (data.has80CItems || []).reduce((sum, key) => {
    return sum + n(data.investments80C?.[key])
  }, 0)
  const deduction80C = Math.min(total80C, CAP_80C)

  // 80D
  const selfCap = (data.ageGroup === 'senior' || data.ageGroup === 'superSenior')
    ? CAP_80D_SELF_ABOVE60
    : CAP_80D_SELF_BELOW60
  const parentCap = data.parentsAbove60 ? CAP_80D_PARENTS_ABOVE60 : CAP_80D_PARENTS_BELOW60
  const selfDed   = (data.hasSelfInsurance && n(data.selfInsurancePremium) > 0)
    ? Math.min(n(data.selfInsurancePremium), selfCap)
    : 0
  const parentDed = (data.hasParentInsurance && n(data.parentInsurancePremium) > 0)
    ? Math.min(n(data.parentInsurancePremium), parentCap)
    : 0
  const deduction80D = selfDed + parentDed

  // Personal NPS 80CCD(1B) — capped at 50K
  const deductionPersonalNPS = (data.hasPersonalNPS && n(data.personalNPS) > 0)
    ? Math.min(n(data.personalNPS), CAP_80CCD1B)
    : 0

  // Employer NPS 80CCD(2) — both regimes, capped at 14% of basic
  const employerNPSDeduction = data.hasEmployerNPS
    ? Math.min(n(data.employerNPS), EMPLOYER_NPS_PCT_OF_BASIC * annualBasic)
    : 0

  // Home loan interest Section 24(b)
  const deductionHomeLoanInterest = (data.hasHomeLoan &&
    (data.loanOwnership === 'own' || data.loanOwnership === 'joint') &&
    n(data.homeLoanInterest) > 0)
    ? Math.min(n(data.homeLoanInterest), CAP_24B)
    : 0

  // 80TTA / 80TTB — savings/FD interest deduction
  let deduction80TTA_TTB = 0
  if (data.hasOtherIncome) {
    const isSeniorOrAbove = data.ageGroup === 'senior' || data.ageGroup === 'superSenior'
    if (isSeniorOrAbove) {
      // 80TTB: seniors can deduct FD + savings interest up to 50K
      const totalInterest = n(data.fdInterest) + n(data.savingsInterest)
      deduction80TTA_TTB = Math.min(totalInterest, CAP_80TTB)
    } else {
      // 80TTA: only savings interest, up to 10K
      deduction80TTA_TTB = Math.min(n(data.savingsInterest), CAP_80TTA)
    }
  }

  const totalDeductions = standardDeduction + professionalTaxDeduction + hraExemption +
    deduction80C + deduction80D + deductionPersonalNPS + employerNPSDeduction +
    deductionHomeLoanInterest + deduction80TTA_TTB

  const taxableIncome = Math.max(0, grossIncome - totalDeductions)

  // Age-based slabs
  const slabs = isSuperSenior
    ? OLD_REGIME_SLABS_SUPER_SENIOR
    : data.ageGroup === 'senior'
      ? OLD_REGIME_SLABS_SENIOR
      : OLD_REGIME_SLABS_BELOW60

  const slabTax = applySlabs(taxableIncome, slabs)

  // 87A rebate: not for super senior, only if taxableIncome ≤ 5L
  const rebate = (!isSuperSenior && taxableIncome <= REBATE_87A_OLD_INCOME_LIMIT)
    ? Math.min(slabTax, REBATE_87A_OLD_MAX)
    : 0

  const taxAfterRebate = Math.max(0, slabTax - rebate)
  const cess     = Math.round(taxAfterRebate * CESS_RATE)
  const totalTax = taxAfterRebate + cess

  return {
    grossIncome,
    taxableIncome,
    standardDeduction,
    professionalTaxDeduction,
    hraExemption,
    deduction80C,
    deduction80D,
    deductionPersonalNPS,
    employerNPSDeduction,
    deductionHomeLoanInterest,
    deduction80TTA_TTB,
    slabTax,
    rebate,
    marginalRelief: 0,   // no marginal relief in old regime
    cess,
    totalTax,
  }
}

// ─── compareRegimes ───────────────────────────────────────────────────────────

export function compareRegimes(newResult, oldResult) {
  const recommended = newResult.totalTax <= oldResult.totalTax ? 'new' : 'old'
  const savings     = Math.abs(newResult.totalTax - oldResult.totalTax)
  return { recommended, savings }
}

// ─── calculateTDSPosition ─────────────────────────────────────────────────────

export function calculateTDSPosition(totalTax, tdsDeducted) {
  const diff = tdsDeducted - totalTax
  if (diff > 0) return { type: 'refund',   amount: diff }
  if (diff < 0) return { type: 'payable',  amount: Math.abs(diff) }
  return           { type: 'settled', amount: 0 }
}

// ─── computeTax (master) ──────────────────────────────────────────────────────

export function computeTax(data) {
  const newRegime = calculateNewRegimeTax(data)
  const oldRegime = calculateOldRegimeTax(data)
  const { recommended, savings } = compareRegimes(newRegime, oldRegime)

  const employerTDS = n(data.tdsDeducted)
  const bankTDS     = (data.hasOtherIncome && n(data.fdInterest) > 0) ? n(data.bankTDS) : 0
  const tdsDeducted = employerTDS + bankTDS

  const recommendedTax = recommended === 'new' ? newRegime.totalTax : oldRegime.totalTax
  const tds = calculateTDSPosition(recommendedTax, tdsDeducted)

  return { newRegime, oldRegime, recommended, savings, tds, tdsDeducted, employerTDS, bankTDS }
}
