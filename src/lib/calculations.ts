import { Rental } from '@/types/rental';
import { differenceInDays, parseISO } from 'date-fns';

export interface ChargeBreakdown {
  rentalDays: number;
  dailyCharges: number;
  includedKm: number;
  totalKm: number;
  extraKm: number;
  kmCharges: number;
  totalAmount: number;
}

export function calculateRentalDays(startDate: string, endDate: string): number {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  const days = differenceInDays(end, start);
  return Math.max(1, days); // Minimum 1 day
}

export function calculateKMCharges(
  rental: Rental,
  kmIncludedPerDay: number,
  kmRate: number
): ChargeBreakdown {
  if (!rental.end_km || !rental.end_date) {
    // Rental not completed yet
    return {
      rentalDays: 0,
      dailyCharges: 0,
      includedKm: 0,
      totalKm: 0,
      extraKm: 0,
      kmCharges: 0,
      totalAmount: 0,
    };
  }

  const rentalDays = calculateRentalDays(rental.start_date, rental.end_date);
  const totalKm = rental.end_km - rental.start_km;
  const includedKm = rentalDays * kmIncludedPerDay;
  const extraKm = Math.max(0, totalKm - includedKm);
  const kmCharges = extraKm * kmRate;
  const dailyCharges = rentalDays * rental.daily_rate;
  const totalAmount = dailyCharges + kmCharges;

  return {
    rentalDays,
    dailyCharges,
    includedKm,
    totalKm,
    extraKm,
    kmCharges,
    totalAmount,
  };
}

export function calculateTotalRentalCost(
  rental: Rental,
  kmIncludedPerDay: number,
  kmRate: number
): number {
  const breakdown = calculateKMCharges(rental, kmIncludedPerDay, kmRate);
  return breakdown.totalAmount;
}

export function generateInvoice(rental: Rental, kmIncludedPerDay: number, kmRate: number) {
  const breakdown = calculateKMCharges(rental, kmIncludedPerDay, kmRate);
  
  return {
    rentalId: rental.id,
    startDate: rental.start_date,
    endDate: rental.end_date,
    rentalDays: breakdown.rentalDays,
    dailyRate: rental.daily_rate,
    dailyCharges: breakdown.dailyCharges,
    startKm: rental.start_km,
    endKm: rental.end_km,
    totalKm: breakdown.totalKm,
    includedKm: breakdown.includedKm,
    extraKm: breakdown.extraKm,
    kmRate: kmRate,
    kmCharges: breakdown.kmCharges,
    totalAmount: breakdown.totalAmount,
  };
}

