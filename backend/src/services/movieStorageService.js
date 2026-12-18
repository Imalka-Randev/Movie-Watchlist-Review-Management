import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const cloneMovies = (movies) => movies.map((movie) => ({ ...movie }));

export const createMovieStorageService = (filePath = env.dataFilePath) => {
  let operationQueue = Promise.resolve();

  const enqueue = (task) => {
    const next = operationQueue.then(task, task);
    operationQueue = next.catch(() => {});
    return next;
  };

  const writeAtomically = async (movies) => {
    if (!Array.isArray(movies)) {
      throw new AppError('Movie storage data must be an array', 500);
    }

    const dirPath = path.dirname(filePath);
    const baseName = path.basename(filePath);
    const tempFilePath = path.join(
      dirPath,
      `.${baseName}.${process.pid}.${crypto.randomUUID()}.tmp`
    );

    const serialized = `${JSON.stringify(movies, null, 2)}\n`;
    let fileHandle = null;

    try {
      await fs.mkdir(dirPath, { recursive: true });
      fileHandle = await fs.open(tempFilePath, 'w', 0o644);
      await fileHandle.writeFile(serialized, 'utf8');
      await fileHandle.sync();
      await fileHandle.close();
      fileHandle = null;

      await fs.rename(tempFilePath, filePath);
    } catch (error) {
      if (fileHandle) {
        await fileHandle.close().catch(() => {});
      }
      await fs.unlink(tempFilePath).catch(() => {});
      throw new AppError(`Failed to save movie records to storage: ${error.message}`, 500);
    }
  };

  const readUnsafe = async () => {
    let rawContent;

    try {
      rawContent = await fs.readFile(filePath, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') {
        await writeAtomically([]);
        return [];
      }
      throw new AppError(`Failed to read movie storage file: ${error.message}`, 500);
    }

    if (!rawContent.trim()) {
      throw new AppError(
        'Movie storage file is empty or corrupted; refusing to overwrite existing data',
        500
      );
    }

    let parsed;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      throw new AppError(
        'Movie storage file contains invalid JSON; refusing to overwrite existing data',
        500
      );
    }

    if (!Array.isArray(parsed)) {
      throw new AppError(
        'Movie storage file has an invalid format (expected a JSON array)',
        500
      );
    }

    return cloneMovies(parsed);
  };

  const readMovies = () => enqueue(() => readUnsafe());

  const saveMovies = (movies) => enqueue(() => writeAtomically(cloneMovies(movies)));

  const mutateMovies = (mutator) =>
    enqueue(async () => {
      const currentMovies = await readUnsafe();
      const { movies: nextMovies, result } = await mutator(currentMovies);
      await writeAtomically(nextMovies);
      return result;
    });

  return {
    filePath,
    readMovies,
    saveMovies,
    mutateMovies,
  };
};

export const movieStorageService = createMovieStorageService(env.dataFilePath);
