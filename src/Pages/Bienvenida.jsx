import logo from '../Assets/Logo.png';
import './Bienvenida.css';

function Bienvenida() {
  return (
    <section className="bienvenida" aria-label="Bienvenida a JD Studio Web">
      <div className="bienvenida__glow" aria-hidden="true" />
      <div className="bienvenida__content">
        <div className="bienvenida__emblem">
          <span className="bienvenida__orbit bienvenida__orbit--primary" aria-hidden="true" />
          <span className="bienvenida__orbit bienvenida__orbit--secondary" aria-hidden="true" />
          <div className="bienvenida__particles" aria-hidden="true">
            <span className="bienvenida__particle bienvenida__particle--one" />
            <span className="bienvenida__particle bienvenida__particle--two" />
            <span className="bienvenida__particle bienvenida__particle--three" />
            <span className="bienvenida__particle bienvenida__particle--four" />
            <span className="bienvenida__particle bienvenida__particle--five" />
            <span className="bienvenida__particle bienvenida__particle--six" />
          </div>
          <img className="bienvenida__logo" src={logo} alt="JD Studio Web" />
        </div>
        <div className="bienvenida__identity">
          <h1 className="bienvenida__title">
            <span>JD</span>{' '}
            <span className="bienvenida__title-accent">STUDIO</span>{' '}
            <span>WEB</span>
          </h1>
          <p className="bienvenida__subtitle">
            DESARROLLO WEB | DISEÑO | SOLUCIONES DIGITALES
          </p>
        </div>
      </div>
    </section>
  );
}

export default Bienvenida;
