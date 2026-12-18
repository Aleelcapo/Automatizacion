import React from 'react';
import {Composition, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {FPS, H, W} from './serie/tema';
import {VideoSerie} from './serie/Video';
import {VIDEOS} from './registro';
import {DURACION_TANQUE, TanqueBano} from './tres/TanqueBano';
import {DURACION_OLLA, OllaExpres} from './tres/OllaExpres';
import {DURACION_TERMO, Termo} from './tres/Termo';
import {DURACION_LATA, Lata} from './tres/Lata';
import {Contacto, DURACION_CONTACTO} from './tres/Contacto';
import {DURACION_MICROONDAS, Microondas} from './tres/Microondas';
import {DURACION_ENCENDEDOR, Encendedor} from './tres/Encendedor';
import {DURACION_PASTILLA, PastillaVideo} from './tres/Pastilla';
import {ChapaVideo, DURACION_CHAPA} from './tres/Chapa';
import {DURACION_LLANTA, LlantaVideo} from './tres/Llanta';
import {DURACION_LICUADORA, LicuadoraVideo} from './tres/Licuadora';
import {DURACION_PLANCHA, PlanchaVideo} from './tres/Plancha';
import {DURACION_REGULADOR, ReguladorVideo} from './tres/Regulador';
import {DURACION_PLUMA, PlumaVideo} from './tres/Pluma';
import {DURACION_EXTINTOR, ExtintorVideo} from './tres/Extintor';
import {DURACION_PRUEBA_BARCO, PruebaBarco} from './ilustra/Barco';
import {DURACION_PRUEBA_HIPO, PruebaHipo} from './ilustra/Hipo';
import {DURACION_PULPO, PulpoVideo} from './ilustra/Pulpo';
import {CachaloteVideo, DURACION_CACHALOTE} from './ilustra/Cachalote';
import {DURACION_TUCAN, TucanVideo} from './ilustra/Tucan';
import {AjoloteVideo, DURACION_AJOLOTE} from './ilustra/Ajolote';
import {DURACION_GUACAMAYO, GuacamayoVideo} from './ilustra/Guacamayo';
import {DURACION_IGUANA, IguanaVideo} from './ilustra/Iguana';
import {CamaleonVideo, DURACION_CAMALEON} from './ilustra/Camaleon';
import {DURACION_ERIZO, ErizoVideo} from './ilustra/Erizo';
import {DURACION_TORTUGA, TortugaVideo} from './ilustra/Tortuga';
import {DURACION_PEREZOSO, PerezosoVideo} from './ilustra/Perezoso';
import {DURACION_HURON, HuronVideo} from './ilustra/Huron';
import {DURACION_PETAURO, PetauroVideo} from './ilustra/Petauro';
import {DURACION_FENEC, FenecVideo} from './ilustra/Fenec';
import {DURACION_SURICATA, SuricataVideo} from './ilustra/Suricata';
import {DURACION_DRAGON, DragonVideo} from './ilustra/Dragon';
import {DURACION_KINKAJU, KinkajuVideo} from './ilustra/Kinkaju';
import {DURACION_PITON, PitonVideo} from './ilustra/Piton';
import {DURACION_TARANTULA, TarantulaVideo} from './ilustra/Tarantula';
import {DURACION_TITI, TitiVideo} from './ilustra/Titi';
import {DURACION_COATI, CoatiVideo} from './ilustra/Coati';
import {DURACION_CACATUA, CacatuaVideo} from './ilustra/Cacatua';
import {DURACION_MEGALODON, MegalodonVideo} from './ilustra/Megalodon';
import {DURACION_LECHUZA, LechuzaVideo} from './ilustra/Lechuza';
import {DURACION_NUTRIA, NutriaVideo} from './ilustra/Nutria';
import {DURACION_ARMADILLO, DURACION_ARMADILLO_EXTRA, ArmadilloVideo, ArmadilloProximo, ArmadilloFicha, ArmadilloIlustrado} from './ilustra/Armadillo';
import {DURACION_OSO_HORMIGUERO, OsoHormigueroIlustrado} from './ilustra/OsoHormiguero';
import {DURACION_PUERCOESPIN, PuercoespinIlustrado} from './ilustra/Puercoespin';
import {DURACION_CAPIBARA, CapibaraVideo} from './ilustra/Capibara';

for (const [archivo, peso] of [
  ['Inter-SemiBold.otf', '600'],
  ['Inter-Bold.otf', '700'],
  ['Inter-ExtraBold.otf', '800'],
  ['Inter-Black.otf', '900'],
] as const) {
  loadFont({family: 'Inter', url: staticFile(`fonts/${archivo}`), weight: peso});
}

export const Root: React.FC = () => (
  <>
    {VIDEOS.map((v) => (
      <Composition
        key={v.id}
        id={v.id.replace(/_/g, '-')}
        component={VideoSerie}
        durationInFrames={Math.ceil(v.datos.duration * FPS)}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{id: v.id}}
      />
    ))}
    <Composition id="tanque-bano" component={TanqueBano} durationInFrames={Math.ceil(DURACION_TANQUE * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="olla" component={OllaExpres} durationInFrames={Math.ceil(DURACION_OLLA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="termo" component={Termo} durationInFrames={Math.ceil(DURACION_TERMO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="lata" component={Lata} durationInFrames={Math.ceil(DURACION_LATA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="contacto" component={Contacto} durationInFrames={Math.ceil(DURACION_CONTACTO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="microondas" component={Microondas} durationInFrames={Math.ceil(DURACION_MICROONDAS * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="encendedor" component={Encendedor} durationInFrames={Math.ceil(DURACION_ENCENDEDOR * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="pastilla" component={PastillaVideo} durationInFrames={Math.ceil(DURACION_PASTILLA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="chapa" component={ChapaVideo} durationInFrames={Math.ceil(DURACION_CHAPA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="llanta" component={LlantaVideo} durationInFrames={Math.ceil(DURACION_LLANTA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="licuadora" component={LicuadoraVideo} durationInFrames={Math.ceil(DURACION_LICUADORA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="plancha" component={PlanchaVideo} durationInFrames={Math.ceil(DURACION_PLANCHA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="regulador-gas" component={ReguladorVideo} durationInFrames={Math.ceil(DURACION_REGULADOR * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="pluma" component={PlumaVideo} durationInFrames={Math.ceil(DURACION_PLUMA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="prueba-barco" component={PruebaBarco} durationInFrames={Math.ceil(DURACION_PRUEBA_BARCO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="prueba-hipo" component={PruebaHipo} durationInFrames={Math.ceil(DURACION_PRUEBA_HIPO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="pulpo" component={PulpoVideo} durationInFrames={Math.ceil(DURACION_PULPO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="cachalote" component={CachaloteVideo} durationInFrames={Math.ceil(DURACION_CACHALOTE * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="tucan" component={TucanVideo} durationInFrames={Math.ceil(DURACION_TUCAN * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="ajolote2" component={AjoloteVideo} durationInFrames={Math.ceil(DURACION_AJOLOTE * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="guacamayo" component={GuacamayoVideo} durationInFrames={Math.ceil(DURACION_GUACAMAYO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="iguana" component={IguanaVideo} durationInFrames={Math.ceil(DURACION_IGUANA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="camaleon" component={CamaleonVideo} durationInFrames={Math.ceil(DURACION_CAMALEON * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="erizo" component={ErizoVideo} durationInFrames={Math.ceil(DURACION_ERIZO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="tortuga" component={TortugaVideo} durationInFrames={Math.ceil(DURACION_TORTUGA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="perezoso" component={PerezosoVideo} durationInFrames={Math.ceil(DURACION_PEREZOSO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="huron" component={HuronVideo} durationInFrames={Math.ceil(DURACION_HURON * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="petauro" component={PetauroVideo} durationInFrames={Math.ceil(DURACION_PETAURO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="fenec" component={FenecVideo} durationInFrames={Math.ceil(DURACION_FENEC * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="suricata" component={SuricataVideo} durationInFrames={Math.ceil(DURACION_SURICATA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="dragon" component={DragonVideo} durationInFrames={Math.ceil(DURACION_DRAGON * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="kinkaju" component={KinkajuVideo} durationInFrames={Math.ceil(DURACION_KINKAJU * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="piton" component={PitonVideo} durationInFrames={Math.ceil(DURACION_PITON * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="tarantula" component={TarantulaVideo} durationInFrames={Math.ceil(DURACION_TARANTULA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="titi" component={TitiVideo} durationInFrames={Math.ceil(DURACION_TITI * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="coati" component={CoatiVideo} durationInFrames={Math.ceil(DURACION_COATI * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="cacatua" component={CacatuaVideo} durationInFrames={Math.ceil(DURACION_CACATUA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="megalodon" component={MegalodonVideo} durationInFrames={Math.ceil(DURACION_MEGALODON * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="lechuza" component={LechuzaVideo} durationInFrames={Math.ceil(DURACION_LECHUZA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="nutria" component={NutriaVideo} durationInFrames={Math.ceil(DURACION_NUTRIA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="puercoespin" component={PuercoespinIlustrado} durationInFrames={Math.ceil(DURACION_PUERCOESPIN * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="osoHormiguero" component={OsoHormigueroIlustrado} durationInFrames={Math.ceil(DURACION_OSO_HORMIGUERO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="armadillo" component={ArmadilloVideo} durationInFrames={Math.ceil(DURACION_ARMADILLO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="armadilloProximo" component={ArmadilloProximo} durationInFrames={Math.ceil(DURACION_ARMADILLO_EXTRA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="armadilloIlustrado" component={ArmadilloIlustrado} durationInFrames={Math.ceil(DURACION_ARMADILLO * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="armadilloFicha" component={ArmadilloFicha} durationInFrames={Math.ceil(DURACION_ARMADILLO_EXTRA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="capibara" component={CapibaraVideo} durationInFrames={Math.ceil(DURACION_CAPIBARA * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="extintor" component={ExtintorVideo} durationInFrames={Math.ceil(DURACION_EXTINTOR * FPS)} fps={FPS} width={W} height={H} />
  </>
);
