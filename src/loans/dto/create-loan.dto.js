import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsDefined,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  ValidateIf,
} from 'class-validator';

const toIntOrUndefined = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? value : n;
};

export class CreateLoanDto {
  @Transform(toIntOrUndefined)
  @IsDefined({ message: 'Buku wajib dipilih' })
  @IsInt({ message: 'ID buku harus berupa angka bulat' })
  book_id;

  @IsNotEmpty({ message: 'Tanggal pinjam wajib diisi' })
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
