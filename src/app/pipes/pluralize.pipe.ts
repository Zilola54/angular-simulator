import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'pluralize',
  standalone: true
})
export class PluralizePipe implements PipeTransform {

  transform(
    value: number | string | null | undefined, 
    one: string, 
    few: string, 
    many: string
  ): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numericValue: number = Number(value);

    if (Number.isNaN(numericValue)) {
      return String(value);
    }

    const absNumber: number = Math.abs(Math.trunc(numericValue));

    const lastTwoDigits: number = absNumber % 100;
    const lastDigit: number = absNumber % 10;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
      return `${numericValue} ${many}`;
    }

    if (lastDigit === 1) {
      return `${numericValue} ${one}`;
    }

    if (lastDigit >= 2 && lastDigit <= 4) {
      return `${numericValue} ${few}`;
    }

    return `${numericValue} ${many}`;
  }
}
