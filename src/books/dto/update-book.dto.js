import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toNumberIfPresent = ({ value }) => {
  if (value === undefined || value === null || value === '') return value;
  const n = Number(value);
  return Number.isNaN(n) ? value : n;
};

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(255, { message: 'Judul maksimal 255 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(255, { message: 'Penulis maksimal 255 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(255, { message: 'Penerbit maksimal 255 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toNumberIfPresent)
  @IsInt({ message: 'Tahun terbit harus berupa angka bulat' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(new Date().getFullYear() + 1, { message: 'Tahun terbit tidak valid' })
  tahun_terbit;

  @IsOptional()
  @Transform(toNumberIfPresent)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;

  // Dikirim ReactJS saat mengubah buku dengan FormData (method spoofing)
  @IsOptional()
  @IsIn(['PATCH', 'PUT'])
  _method;

  // Bernilai '1' jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1', 'true', 'false'])
  remove_cover;
}
