import { useContext } from "react";
import { CharacterFavoritesContext } from "./CharacterFavoritesContext";

export function useCharacterFavorites() {
  const context = useContext(CharacterFavoritesContext);

  if (!context) {
    throw new Error(
      "useCharacterFavorites must be used inside CharacterFavoritesProvider",
    );
  }

  return context;
}
