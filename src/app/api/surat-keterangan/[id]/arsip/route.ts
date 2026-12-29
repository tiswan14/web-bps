import { NextResponse } from "next/server";
import {
  getStreamArsipSuratKeterangan,
  hapusArsipSuratKeterangan,
  uploadArsipSuratKeterangan,
} from "@/modules/surat-keterangan/services/surat-keterangan-arsip.server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { stream, contentType, fileName } =
      await getStreamArsipSuratKeterangan(id);

    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Gagal memuat file arsip.",
      },
      { status: 404 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "File arsip tidak valid." },
        { status: 400 }
      );
    }

    const updated = await uploadArsipSuratKeterangan(id, file);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("Upload arsip Surat Keterangan gagal:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Gagal mengunggah file arsip.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const updated = await hapusArsipSuratKeterangan(id);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Gagal menghapus arsip.",
      },
      { status: 500 }
    );
  }
}
