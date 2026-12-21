import {createContext} from 'react';

// Scoped to the driving scene. The home screen and character previews keep
// their own outfits even when the player changes the in-game decorations.
export const ChristmasEnabled=createContext(false);
export const LightBudget=createContext('normal');
