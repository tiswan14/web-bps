import type { SuratTugasFormValues } from '../schemas/surat-tugas.schema'

export type SuratTugasFormInput = SuratTugasFormValues

export type SuratTugasPesertaInput = SuratTugasFormValues['peserta'][number]
