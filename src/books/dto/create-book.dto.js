import { Transform } from 'class-transformer';
import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toIntOrUndefined = ({ value }) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? value : n;
};

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(255, { message: 'Judul maksimal 255 karakter' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(255, { message: 'Penulis maksimal 255 karakter' })
  penulis;

  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(255, { message: 'Penerbit maksimal 255 karakter' })
  penerbit;

  @Transform(toIntOrUndefined)
  @IsDefined({ message: 'Tahun terbit wajib diisi' })
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(new Date().getFullYear() + 1, { message: 'Tahun terbit tidak valid' })
  tahun_terbit;

  @Transform(toIntOrUndefined)
  @IsDefined({ message: 'Stok wajib diisi' })
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;
}
