import { Pipe, PipeTransform } from '@angular/core';

export type PhoneFormatMode = 'compact' | 'international' | 'national' | 'masked';

@Pipe({
  name: 'phoneFormat',
  standalone: true
})
export class PhoneFormatPipe implements PipeTransform {

  transform(value: string | number | null | undefined, mode: PhoneFormatMode = 'international'): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const withoutExtension: string = String(value).split(/[xX]|ext/)[0];

    const digits: string = withoutExtension.replace(/\D/g, '');

    if (!digits) {
      return String(value);
    }
    let countryCode: string = '38';
    let mainNumber: string = digits;

    if (digits.length > 10) {
      countryCode = digits.slice(0, digits.length - 10);
      mainNumber = digits.slice(-10);
    } else if (digits.length < 10) {
      return mode === 'compact' ? `+${digits}` : digits;
    }
    const operatorCode: string = mainNumber.slice(0, 3);
    const part1: string = mainNumber.slice(3, 6);
    const part2: string = mainNumber.slice(6, 8);
    const part3: string = mainNumber.slice(8, 10);

    switch (mode) {
      case 'compact':
        return `+${countryCode}${mainNumber}`;

      case 'international':
        return `+${countryCode} ${operatorCode} ${part1} ${part2} ${part3}`;

      case 'national':
        return `${operatorCode} ${part1} ${part2} ${part3}`;

      case 'masked':
        return `+${countryCode} ${operatorCode} *** ** ${part3}`;

      default:
        return `+${countryCode} ${operatorCode} ${part1} ${part2} ${part3}`;
    }
  }
}
