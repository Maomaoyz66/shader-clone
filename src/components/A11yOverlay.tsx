"use client";

import { PROJECTS } from "@/config/projects";

export default function A11yOverlay() {
  return (
    <div id="a11y-overlay" aria-live="polite">
      <a className="a11y-skip-to-content a11y-hidden" href="#main-content">
        Skip to content
      </a>

      <nav className="a11y-hidden" aria-label="Primary">
        <a href="#" aria-label="Shader — Home">
          Shader — Home
        </a>
        <ul>
          <li>
            <a href="#hero">Home</a>
          </li>
          <li>
            <a href="#selected-work">Selected Work</a>
          </li>
          <li>
            <a href="#about-us">About Us</a>
          </li>
          <li>
            <a href="#contact">Contact</a>
          </li>
        </ul>
        <a href="#">Book a call</a>
      </nav>

      <section id="hero" className="a11y-hidden" aria-labelledby="hero-h1">
        <h1 id="hero-h1">
          A Creative Development Studio, Plugged into the Future
        </h1>
        <p>Scroll to Inspect Our Closed Deals</p>
      </section>

      <section
        id="selected-work"
        className="a11y-hidden"
        aria-labelledby="selected-work-h2"
      >
        <h2 id="selected-work-h2">Selected Work</h2>
        <p>Browse our project carousel to explore our selected work.</p>
        <div role="region" aria-label="Project carousel">
          <button type="button">Previous project</button>
          <ol>
            {PROJECTS.map((p) => (
              <li key={p.uid}>
                <h3>{p.title}</h3>
                <a href="#">View project: {p.title}</a>
              </li>
            ))}
          </ol>
          <button type="button">Next project</button>
        </div>
      </section>

      <section
        id="about-us"
        className="a11y-hidden"
        aria-labelledby="about-h2"
      >
        <h2 id="about-h2">
          Making Digital Storytelling More Playful, Powerful, and Alive
        </h2>
        <p>
          Shader is a creative development studio specialized in building
          interactive 3D and AI solutions for the web. Serious about business,
          based in Sweden, and working with brands, agencies and designers
          worldwide.
        </p>
        <p>
          Plugged into the future. While we&apos;re a small team of creative
          engineers, we have a hand-picked network of collaborators: designers,
          3D artists, copywriters, animators, and creative technologists, ready
          to plug in with an array of capabilities.
        </p>
        <p>
          This modular approach means we can scale and adapt to each challenge.
          Whether it&apos;s a WebGL experiment, an interactive product
          visualization, a mobile app, or an AI-driven experience, we help bold
          brands stand out across every screen.
        </p>
        <p>
          We build storytelling platforms that demand attention and reward
          curiosity. We push digital mediums to places you haven&apos;t seen
          before, and have fun doing it. Beyond code, we offer 3D design and
          animation, UI and motion design, concepts and digital strategy,
          full-stack development, and creative consulting.
        </p>
        <p>
          Whether it&apos;s prototyping an idea, launching an augmented reality
          experience, or bringing high-fidelity visuals to life, Shader bridges
          the gap between creative ambition and technical execution. Our
          process is hands-on, collaborative, and tailored for teams that value
          both craft and innovation. We combine technical expertise with a
          designer&apos;s eye, ensuring that every interaction feels natural and
          every pixel is perfectly placed. We&apos;re not your regular IT
          department. We don&apos;t troubleshoot printers.
        </p>
        <p>
          We have had the benefit of working with a large pool of great clients
          throughout the years. Our partnerships ranges from some of the most
          recognizable Swedish brands to international innovators.
        </p>
        <p>
          In today&apos;s fast-paced corporate landscape, you need a partner who
          understands the bottom line. At Shader, we engineer success through
          strategic technical execution.
        </p>
      </section>

      <section id="contact" className="a11y-hidden" aria-labelledby="contact-h2">
        <h2 id="contact-h2">Contact</h2>
        <p>
          Contact us about your digital project idea or general enquires.
          Let&apos;s interface, call us today!
        </p>

        <h3>General Enquiries</h3>
        <ul>
          <li>
            <a href="mailto:hello@shader.se">hello@shader.se</a>
          </li>
          <li>
            <a href="#">Book a call</a>
          </li>
        </ul>

        <h3>Visit us</h3>
        <address>
          Laxholmstorget 3<br />
          602 21 Norrköping
          <br />
          Sweden
        </address>

        <h3>Social</h3>
        <ul>
          <li>
            <a href="#">LinkedIn</a>
          </li>
          <li>
            <a href="#">Instagram</a>
          </li>
          <li>
            <a href="#">X (Twitter)</a>
          </li>
        </ul>

        <h3>New business</h3>
        <p>
          Reach out today to our CEO for new business enquiries at{" "}
          <a href="mailto:ceo@shader.se">ceo@shader.se</a>
        </p>
      </section>

      <footer className="a11y-hidden" aria-label="Footer">
        <a href="#">Accessibility Statement</a>
      </footer>
    </div>
  );
}
