import { AppError } from "../errors/AppError.js";
import type { NoteType } from "../generated/prisma/enums.js";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import {
  bulkDeleteFromCloudinary,
  deleteFromCloudinary,
  uploadToCloudinary,
  validateNoteId,
} from "../lib/utils.js";
import type { NoteUpdate } from "../types/note.type.js";
import { ImageAction } from "../validators/notes.validator.js";

export const addANote = async (userId: string, type: NoteType) => {
  if (!userId) throw new AppError(400, "User id is required");
  const note = await prisma.note.create({
    data: {
      userId,
      type,
      trashedAt: null,
    },
    select: {
      id: true,
      content: true,
      title: true,
      isArchived: true,
      isPinned: true,
      isTrashed: true,
      image: true,
      color: true,
      type: true,
    },
  });

  return note;
};

export const dbUpdateNoteById = async (
  id: string,
  userId: string,
  requestBody: NoteUpdate,
) => {
  validateNoteId(id);

  const updatedNote = await prisma.note.update({
    where: {
      id,
      userId,
    },
    data: {
      ...requestBody,
    },
    select: {
      id: true,
      content: true,
      title: true,
      isArchived: true,
      isPinned: true,
      isTrashed: true,
      image: true,
      color: true,
      type: true,
    },
  });

  return updatedNote;
};

export const dbGetNoteById = async (id: string, userId: string) => {
  validateNoteId(id);
  const note = await prisma.note.findUnique({
    where: {
      id,
      userId,
    },
  });

  if (!note) throw new AppError(404, "Note not found");

  return note;
};

export const dbDeleteNoteById = async (id: string, userId: string) => {
  validateNoteId(id);

  await prisma.note.deleteMany({
    where: {
      id,
      userId,
    },
  });

  return;
};

export const dbDeleteNotes = async (ids: string[], userId: string) => {
  if (!ids || ids.length === 0)
    throw new AppError(400, "Note ids to delete are required");

  const images = await prisma.note.findMany({
    where: {
      userId,
      id: { in: ids },
    },
    select: {
      imagePublicId: true,
    },
  });

  const publicIds = images
    .map((image) => image.imagePublicId)
    .filter((id): id is string => id !== null);

  bulkDeleteFromCloudinary(publicIds);

  await prisma.note.deleteMany({
    where: {
      userId,
      id: {
        in: ids,
      },
    },
  });

  return;
};

export const dbUpdateNotes = async (
  ids: string[],
  userId: string,
  isArchived: boolean,
  isPinned: boolean,
  isTrashed: boolean,
) => {
  const notes = await prisma.note.updateManyAndReturn({
    where: {
      id: {
        in: ids,
      },
      userId,
    },
    data: {
      isArchived,
      isPinned,
      isTrashed,
    },
    select: {
      id: true,
      isArchived: true,
      isPinned: true,
      isTrashed: true,
      color: true,
      title: true,
      content: true,
      type: true,
    },
  });

  return notes;
};

export const dbGetNote = async (
  userId: string,
  page: number = 1,
  pageSize: number = 10,
  search?: string,
) => {
  if (!userId) throw new AppError(400, "User id is required");
  const where = {
    userId,
    isPinned: false,
    isArchived: false,
    isTrashed: false,
    AND: [
      {
        OR: [{ title: { not: "" } }, { content: { not: "" } }],
      },
      ...(search
        ? [
            {
              OR: [
                {
                  title: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
                {
                  content: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  const [notes, totalNotes] = await Promise.all([
    prisma.note.findMany({
      where,
      orderBy: {
        updatedAt: "desc",
      },
      select: {
        id: true,
        title: true,
        content: true,
        isArchived: true,
        image: true,
        isPinned: true,
        isTrashed: true,
        color: true,
        type: true,
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),

    prisma.note.count({
      where,
    }),
  ]);

  return { notes, totalNotes };
};

export const dbGetNoteByArchived = async (
  userId: string,
  page: number = 1,
  pageSize: number = 10,
  search?: string,
) => {
  if (!userId) throw new AppError(400, "User id is required");

  const where = {
    isArchived: true,
    isTrashed: false,
    userId,
    AND: [
      { OR: [{ title: { not: "" } }, { content: { not: "" } }] },
      ...(search
        ? [
            {
              OR: [
                {
                  title: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
                {
                  content: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  const [notes, totalNotes] = await Promise.all([
    await prisma.note.findMany({
      where,
      orderBy: {
        updatedAt: "desc",
      },
      select: {
        id: true,
        title: true,
        content: true,
        isArchived: true,
        isPinned: true,
        isTrashed: true,
        image: true,
        color: true,
        type: true,
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),

    prisma.note.count({
      where,
    }),
  ]);

  return { notes, totalNotes };
};

export const dbGetTrashedNotes = async (
  userId: string,
  page: number = 1,
  pageSize: number = 10,
  search?: string,
) => {
  if (!userId) throw new AppError(400, "User id is required");

  const where = {
    userId,
    isTrashed: true,
    AND: [
      { OR: [{ title: { not: "" } }, { content: { not: "" } }] },
      ...(search
        ? [
            {
              OR: [
                {
                  title: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
                {
                  content: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };
  const [notes, totalNotes] = await Promise.all([
    await prisma.note.findMany({
      where,
      orderBy: {
        updatedAt: "desc",
      },

      select: {
        id: true,
        title: true,
        content: true,
        isArchived: true,
        isPinned: true,
        isTrashed: true,
        image: true,
        color: true,
        type: true,
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),

    prisma.note.count({
      where,
    }),
  ]);

  return { notes, totalNotes };
};

export const dbGetPinnedNotes = async (userId: string, search?: string) => {
  if (!userId) throw new AppError(400, "User id is required");
  const notes = await prisma.note.findMany({
    where: {
      userId,
      isPinned: true,
      isArchived: false,
      isTrashed: false,
      AND: [
        { OR: [{ title: { not: "" } }, { content: { not: "" } }] },
        ...(search
          ? [
              {
                OR: [
                  {
                    title: {
                      contains: search,
                      mode: Prisma.QueryMode.insensitive,
                    },
                  },
                  {
                    content: {
                      contains: search,
                      mode: Prisma.QueryMode.insensitive,
                    },
                  },
                ],
              },
            ]
          : []),
      ],
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      id: true,
      title: true,
      content: true,
      isArchived: true,
      isPinned: true,
      isTrashed: true,
      image: true,
      color: true,
      type: true,
    },
  });
  return notes;
};

export const dbEmptyTrash = async (userId: string) => {
  await prisma.note.deleteMany({
    where: {
      userId,
      isTrashed: true,
    },
  });
  return;
};

export const dbUpdateNoteImageById = async (
  noteId: string,
  userId: string,
  imageFile: unknown,
  imageAction: ImageAction,
) => {
  if (
    typeof imageFile !== "object" ||
    imageFile === null ||
    !("buffer" in imageFile) ||
    !Buffer.isBuffer(imageFile.buffer)
  ) {
    throw new AppError(400, "Invalid image file");
  }
  const buffer = imageFile.buffer;

  const note = await prisma.note.findUnique({
    where: {
      id: noteId,
      userId,
    },
    select: {
      imagePublicId: true,
    },
  });

  if (!note) {
    throw new AppError(404, "Note not found");
  }

  if (imageAction === ImageAction.ADD) {
    if (note.imagePublicId) {
      throw new AppError(409, "Note already has an image; use REPLACE");
    }

    const upload = await uploadToCloudinary(buffer);

    try {
      return await prisma.note.update({
        data: {
          image: upload.secure_url,
          imagePublicId: upload.public_id,
        },
        where: {
          id: noteId,
          userId,
        },
        select: {
          id: true,
          image: true,
        },
      });
    } catch (error) {
      await deleteFromCloudinary(upload.public_id);
      throw error;
    }
  }

  if (imageAction === ImageAction.REPLACE) {
    const upload = await uploadToCloudinary(buffer);
    let updatedNote;

    try {
      updatedNote = await prisma.note.update({
        data: {
          image: upload.secure_url,
          imagePublicId: upload.public_id,
        },
        where: {
          id: noteId,
          userId,
        },
        select: {
          id: true,
          image: true,
        },
      });
    } catch (error) {
      await deleteFromCloudinary(upload.public_id);
      throw error;
    }

    if (note.imagePublicId) {
      await deleteFromCloudinary(note.imagePublicId);
    }

    return updatedNote;
  }

  throw new AppError(400, "Invalid image action");
};

export const deleteImageByNoteId = async (id: string, userId: string) => {
  await prisma.$transaction(async (tx) => {
    const image = await tx.note.findUnique({
      where: {
        id,
        userId,
      },
      select: {
        imagePublicId: true,
      },
    });

    if (!image?.imagePublicId) {
      throw new AppError(404, "Image not found");
    }

    await deleteFromCloudinary(image.imagePublicId);

    const updated = await tx.note.update({
      data: {
        image: null,
        imagePublicId: null,
      },
      where: {
        id,
        userId,
      },
    });

    return updated;
  });
};
