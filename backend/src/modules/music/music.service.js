import * as libraryRepository from "../library/library.repository.js";
import * as reviewsRepository from "../reviews/reviews.repository.js";
import * as collectionsRepository from "../collections/collections.repository.js";
import { ErrorHttp } from "../../utils/errorHttp.js";
import { parsearId } from "../../utils/parsearId.js";

const ITUNES_SEARCH_URL = "https://itunes.apple.com/search";
const ITUNES_LOOKUP_URL = "https://itunes.apple.com/lookup";
const LIMITE_RESULTADOS = 25;

function formatearCancion(resultado) {
  return {
    track_id: resultado.trackId,
    titulo: resultado.trackName,
    artista: resultado.artistName,
    album: resultado.collectionName,
    portada_url: resultado.artworkUrl100?.replace("100x100bb", "300x300bb"),
    genero: resultado.primaryGenreName,
    anio: resultado.releaseDate ? new Date(resultado.releaseDate).getFullYear() : null,
    duracion_ms: resultado.trackTimeMillis ?? null,
  };
}

async function buscarCancionEnItunes(trackId) {
  const respuesta = await fetch(`${ITUNES_LOOKUP_URL}?id=${trackId}`);

  if (!respuesta.ok) {
    throw new Error("iTunes no respondió correctamente");
  }

  const datos = await respuesta.json();
  const resultado = datos.results.find((item) => item.kind === "song" && item.trackId === trackId);
  return resultado ? formatearCancion(resultado) : null;
}

export async function buscarCanciones(term) {
  const termino = typeof term === "string" ? term.trim() : "";

  if (!termino) {
    throw new ErrorHttp(400, "Ingresá algo para buscar");
  }

  const parametros = new URLSearchParams({
    term: termino,
    media: "music",
    entity: "song",
    limit: LIMITE_RESULTADOS,
  });

  let respuesta;
  try {
    respuesta = await fetch(`${ITUNES_SEARCH_URL}?${parametros}`);
  } catch (error) {
    throw new ErrorHttp(502, "No se pudo conectar con iTunes");
  }

  if (!respuesta.ok) {
    throw new ErrorHttp(502, "iTunes no respondió correctamente");
  }

  try {
    const datos = await respuesta.json();
    return datos.results.map(formatearCancion);
  } catch (error) {
    throw new ErrorHttp(502, "No se pudo conectar con iTunes");
  }
}

export async function obtenerCancion(usuarioId, idParam) {
  const trackId = parsearId(idParam);

  if (!trackId) {
    throw new ErrorHttp(400, "La canción no es válida");
  }

  const guardada = await libraryRepository.buscarPorTrackId(usuarioId, trackId);

  let cancion = null;
  try {
    cancion = await buscarCancionEnItunes(trackId);
  } catch (error) {
    cancion = null;
  }

  if (!cancion && !guardada) {
    throw new ErrorHttp(404, "No encontramos esa canción");
  }

  let resena = null;
  let playlists = [];

  if (guardada) {
    [resena, playlists] = await Promise.all([
      reviewsRepository.buscarPorCancion(guardada.id),
      collectionsRepository.listarIdsPorCancion(guardada.id),
    ]);
  }

  return {
    cancion: cancion ?? { ...guardada, track_id: trackId, duracion_ms: null },
    guardada,
    resena,
    playlists,
  };
}
