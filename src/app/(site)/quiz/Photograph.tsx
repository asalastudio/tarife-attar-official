import Image from 'next/image';
import { destinationPhotos } from '@/lib/destination-photos';
import type { TerritoryId } from '@/lib/quiz/scoring';
import styles from './quiz.module.css';

const captions = {
  havana: 'Old Havana, Cuba', beirut: 'Beirut, Lebanon',
  saana: 'Sana’a, Yemen', kazanlak: 'Rose Valley, Bulgaria',
  'big-sur': 'Big Sur, California', azrou: 'Azrou, Morocco',
  granada: 'Granada, Spain', malabar: 'Kozhikode, India', aden: 'Aden, Yemen',
  damascus: 'Isparta, Türkiye', manali: 'Manali, India', siwa: 'Siwa, Egypt',
  carmel: 'Carmel, California', tobago: 'Tobago', tangiers: 'Tangier, Morocco',
  marrakesh: 'Marrakesh, Morocco', riyadh: 'Riyadh, Saudi Arabia', samarkand: 'Samarkand, Uzbekistan',
  kandy: 'Kandy, Sri Lanka', tarifa: 'Tarifa, Spain', astoria: 'Astoria, Oregon', bahia: 'Salvador, Brazil',
};
type Scene = keyof typeof captions;

// Each answer chooses the next photograph, independently of the final score.
export const journeys: Record<TerritoryId, [Scene, Scene, Scene, Scene]> = {
  EMBER: ['aden', 'malabar', 'granada', 'tarifa'],
  PETAL: ['damascus', 'manali', 'kandy', 'siwa'],
  TIDAL: ['tobago', 'carmel', 'bahia', 'tangiers'],
  TERRA: ['marrakesh', 'riyadh', 'samarkand', 'astoria'],
};

const additionalPhotos = {
  kazanlak: {
    author: 'Avishai Teicher', license: 'PD', focus: 46,
    file: 'Roses_pickers_in_roses_vally%2C_kazanlak%2C_bulgaria.jpg',
    alt: 'Workers gather roses in the fields near Kazanlak below the mountains.',
  },
  azrou: {
    author: 'Jorge Franganillo', license: 'by/2.0', focus: 67,
    file: 'Azrou_cedar_forest_%2854242536382%29.jpg',
    alt: 'Saddled horses wait among the tall cedar trees near Azrou.',
  },
};
export function Photograph({ scene }: { scene: Scene }) {
  const photo = scene === 'kazanlak' || scene === 'azrou' ? additionalPhotos[scene] : destinationPhotos[scene];
  return (
    <figure className={styles.plate}>
      <div className={`travel-frame ${styles.frame}`}>
        <Image key={scene} src={`/destinations/${scene}.jpg`} fill priority sizes="(max-width: 800px) 100vw, 53vw"
          style={{ objectPosition: `${scene === 'azrou' ? 28 : 50}% ${photo.focus}%` }} alt={photo.alt} />
      </div>
      <figcaption>
        <span>{captions[scene]}</span>
        <span>
          <a href={`https://commons.wikimedia.org/wiki/File:${photo.file}`} target="_blank" rel="noreferrer">{photo.author}</a>
          {photo.license !== 'PD' && <> · <a href={`https://creativecommons.org/licenses/${photo.license}/`} rel="license noreferrer" target="_blank">
            CC {photo.license.replace('/', ' ').toUpperCase()}</a></>}
          <span className="sr-only"> · Cropped and toned with grain</span>
        </span>
      </figcaption>
    </figure>
  );
}
