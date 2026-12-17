import warriorFront from '../assets/image1.png'
import warriorBack from '../assets/image2.png'
import warriorFile from '../assets/fantasy_warrior.fbx'
import pokerSide from '../assets/gun-cutout.png'
import pokerTop from '../assets/gun1-cutout.png'
import pokerFile from '../assets/blue_poker.fbx'
import armerFront from '../assets/armer-f.png'
import armerBack from '../assets/armer-b.png'
import armerFile from '../assets/armer.fbx'
import samuraiPreview from '../assets/samurai.png'
import samuraiFile from '../assets/samurai.glb?url'
import katanaPreview from '../assets/Katana.png'
import katanaFile from '../assets/Katana.glb?url'
import ffPreview from '../assets/ff.png'
import ffFile from '../assets/ff.obj?url'
import homePreview from '../assets/home.png'
import homeFile from '../assets/home.obj?url'

export const libraryModels = [
  {
    id: 'warrior', name: 'Fantasy Warrior', category: 'FANTASY / CHARACTER',
    description: 'A battle-ready warrior with a weathered axe, shield, and detailed armor. Explore front and back views of this character.',
    format: 'FBX', type: '3D character', fileName: 'ptovox-fantasy-warrior.fbx', fileUrl: warriorFile,
    preview: warriorFront, gallery: [{ label: 'Front view', image: warriorFront }, { label: 'Back view', image: warriorBack }],
  },
  {
    id: 'armer', name: 'Armer', category: 'CHARACTER / ARMOR',
    description: 'Meet Armer, a detailed armored character. Explore the front and back reference views or download the 3D model.',
    format: 'FBX', type: '3D character', fileName: 'ptovox-armer.fbx', fileUrl: armerFile,
    preview: armerFront, gallery: [{ label: 'Front view', image: armerFront }, { label: 'Back view', image: armerBack }],
  },
  {
    id: 'blue-poker', name: 'Blue Poker', category: 'SCI-FI / WEAPON',
    description: 'A sharp, angular sci-fi rifle with an electric blue finish. Inspect its side and top reference views.',
    format: 'FBX', type: '3D weapon', fileName: 'ptovox-blue-poker.fbx', fileUrl: pokerFile, fileSize: 159 * 1024 * 1024,
    preview: pokerSide, gallery: [{ label: 'Side view', image: pokerSide }, { label: 'Top view', image: pokerTop }],
  },
  {
    id: 'samurai', name: 'Samurai', category: 'JAPANESE / CHARACTER',
    description: 'A detailed samurai character model. View the provided preview and download the 3D asset.',
    format: 'GLB', type: '3D character', fileName: 'ptovox-samurai.glb', fileUrl: samuraiFile, fileSize: 20 * 1024 * 1024,
    preview: samuraiPreview, gallery: [{ label: 'Preview', image: samuraiPreview }],
  },
  {
    id: 'katana', name: 'Katana', category: 'JAPANESE / WEAPON',
    description: 'A Japanese katana weapon model, ready to preview and add to your project.',
    format: 'GLB', type: '3D weapon', fileName: 'ptovox-katana.glb', fileUrl: katanaFile,
    preview: katanaPreview, gallery: [{ label: 'Preview', image: katanaPreview }],
  },
  {
    id: 'ff', name: 'FF', category: 'CHARACTER / STREETWEAR',
    description: 'A stylized character in a red streetwear jacket. View the preview and download the OBJ model.',
    format: 'OBJ', type: '3D character', fileName: 'ptovox-ff-character.obj', fileUrl: ffFile, fileSize: 168 * 1024 * 1024,
    preview: ffPreview, gallery: [{ label: 'Preview', image: ffPreview }],
  },
  {
    id: 'home', name: 'Home', category: 'ARCHITECTURE / HOME',
    description: 'A 3D home model. View the provided preview and download the OBJ asset.',
    format: 'OBJ', type: '3D model', fileName: 'ptovox-home.obj', fileUrl: homeFile,
    preview: homePreview, gallery: [{ label: 'Preview', image: homePreview }],
  },
]
