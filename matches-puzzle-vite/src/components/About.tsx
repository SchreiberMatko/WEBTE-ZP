import { useEffect, type CSSProperties } from 'react';
import Icon from './Icon';
import { startBoard } from '../logic/row';
import type { Stick } from '../logic/slots';
import matchImage from '../assets/match.png';
import burnedImage from '../assets/match-burned.png';
import './About.css';

// The example. To show another one, change these two and the texts under the pictures.
const START = '3+6=3';
const SOLUTION = '9-6=3';

const start = startBoard([...START]).matches;
const solved = startBoard([...SOLUTION]).matches;

// The matches of the first board that have no match in the same place on the second one.
function onlyIn(first: Stick[], second: Stick[]) {
  return first.filter(a => !second.some(b => b.x === a.x && b.y === a.y && b.angle === a.angle));
}

// A match that only lies there. It looks the same as on the board, but it can not be moved.
function Still({ match, image, className = '' }: { match: Stick; image: string; className?: string }) {
  const style = { '--x': match.x, '--y': match.y, '--angle': `${match.angle}deg` } as CSSProperties;
  return (
    <div className={`match ${className}`} data-burned={image === burnedImage} style={style}>
      <img src={image} alt="" draggable={false} />
    </div>
  );
}

// The page behind the link in the "How to play" tab: what the game is about, and one solved puzzle.
function About() {
  // The name of the page is also printed at the top of the paper.
  useEffect(() => {
    const title = document.title;
    document.title = `About the game – ${title}`;
    window.scrollTo(0, 0);
    return () => {
      document.title = title;
    };
  }, []);

  return (
    <main className="main about">
      <a className="button about__back" href="#">
        <Icon name="back" /> Back to the game
      </a>

      <section className="about__part">
        <h2>About the game</h2>
        <div className="about__columns about__text">
          <p>
            Matches puzzle is a game with matchsticks. Every puzzle is an equation or a group of shapes
            made of matches. Move only as many matches as the puzzle allows to make the equation true,
            or to make the shapes from the goal.
          </p>
          <ul>
            <li><strong>Arabic</strong>: make an equation with the digits 0 to 9 true.</li>
            <li><strong>Roman</strong>: make an equation with Roman numerals true.</li>
            <li><strong>Geometry</strong>: make the shapes that the puzzle asks for.</li>
          </ul>
          <p>
            A match that you have moved looks burned, so you can see which ones you have used. When you
            think that the puzzle is solved, click Submit.
          </p>
        </div>
      </section>

      <section className="about__part">
        <h2>Example: move 1 match to make the equation true</h2>
        <div className="about__columns">
          <figure>
            <div className="about__board" role="img" aria-label={`${START} made of matches`}>
              <div className="board locked">
                {start.map((match, i) => <Still key={i} match={match} image={matchImage} />)}
              </div>
            </div>
            <figcaption>
              <strong>Puzzle: {START}</strong>
              3 + 6 is 9, not 3, so the equation is not true.
            </figcaption>
          </figure>

          <figure>
            <div className="about__board" role="img" aria-label={`${SOLUTION} made of matches`}>
              <div className="board locked">
                {/* Pale: where the moved match was. Burned: where it is now. */}
                {onlyIn(start, solved).map((match, i) => (
                  <Still key={`from-${i}`} match={match} image={matchImage} className="about__before" />
                ))}
                {solved.map((match, i) => (
                  <Still key={i} match={match} image={onlyIn(solved, start).includes(match) ? burnedImage : matchImage} />
                ))}
              </div>
            </div>
            <figcaption>
              <strong>Solution: {SOLUTION}</strong>
              The standing match of the plus moves to the first 3. The plus becomes a minus and the 3
              becomes a 9.
            </figcaption>
          </figure>
        </div>
      </section>
    </main>
  );
}

export default About;
