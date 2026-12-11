import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  ValidateIf,
} from 'class-validator';

const toNumberIfPresent = ({ value }) => {
  if (value === undefined || value === null || value === '') return value;
  const n = Number(value);
  return Number.isNaN(n) ? value : n;
};

export class UpdateLoanDto {
  @IsOptional()
  @Transform(toNumberIfPresent)
  @IsInt({ message: 'ID buku harus berupa angka bulat' })
  book_id;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'Tanggal pinjam harus berupa tanggal yang valid (YYYY-MM-DD)' },
  )
  tanggal_pinjam;

  @IsOptional()
  @ValidateIf((o) => o.tanggal_kembali !== null && o.tanggal_kembali !== '')
  @IsDateString(
    {},
    { message: 'Tanggal kembali harus berupa tanggal yang valid (YYYY-MM-DD)' },
  )
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus Dipinjam atau Dikembalikan',
  })
  status;
}
