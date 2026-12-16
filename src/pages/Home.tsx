/** The Ritual Atlas: eight art-directed sections. */
import CosmicNote from '../components/home/CosmicNote';
import Discovery from '../components/home/Discovery';
import FounderStory from '../components/home/FounderStory';
import Objects from '../components/home/Objects';
import Opening from '../components/home/Opening';
import Rituals from '../components/home/Rituals';
import Signature from '../components/home/Signature';
import Statement from '../components/home/Statement';

export default function Home() {
  return (
    <>
      <Opening />
      <Statement />
      <Rituals />
      <Objects />
      <CosmicNote />
      <FounderStory />
      <Discovery />
      <Signature />
    </>
  );
}
