---
permalink: /
title: "Amirhossein Samandar"
seo_title: "Amirhossein Samandar | Cosmology and Statistical Inference"
description: "Ph.D. candidate in physics at Case Western Reserve University working on statistical inference for cosmology, cosmic topology, and calibrated ML evaluation."
hide_title: true
body_class: home
redirect_from:
  - /about/
  - /about.html
---
{%- assign profile = site.data.profile -%}
{%- assign home = site.data.home -%}
<div markdown="0">

<section class="stage" id="top" aria-labelledby="hero-name" data-scene-window>
  <div class="wrap stage__inner">
    <div class="stage__copy">
      <div class="stage__id">
        <img class="stage__avatar" src="{{ profile.portrait | relative_url }}" alt="{{ profile.portrait_alt }}" width="640" height="640" fetchpriority="high">
        <p class="stage__eyebrow"><span class="stage__pulse" aria-hidden="true"></span>Cosmology · Statistical inference · Machine learning</p>
      </div>
      <h1 id="hero-name" class="stage__name">{{ profile.name }}</h1>
      <p class="stage__role">{{ profile.role }}, {{ profile.institution }}</p>
      <p class="status-chip"><span class="status-chip__dot" aria-hidden="true"></span>{{ profile.availability }} · Ph.D. defended {{ profile.phd_defended }}; conferral expected {{ profile.phd_expected }}</p>
      <ul class="actions" aria-label="Key documents and contact">
        <li><a class="btn btn--primary" href="{{ profile.cv_pdf | relative_url }}">CV <span class="btn__meta">PDF</span></a></li>
        {%- if profile.statement_available %}
        <li><a class="btn" href="{{ profile.statement_pdf | relative_url }}">Research statement <span class="btn__meta">PDF</span></a></li>
        {%- else %}
        <li><a class="btn" href="{{ '/research-plan/#research-statement' | relative_url }}">Research statement</a></li>
        {%- endif %}
        <li><a class="btn btn--ghost" href="#lab">Try the detectability lab <span aria-hidden="true">→</span></a></li>
      </ul>
    </div>
    {% include cosmos-hud.html %}
  </div>
</section>

<nav class="rail" aria-label="Sections on this page" data-rail-nav hidden></nav>

<div class="modules">

<section class="module module--about" id="about" data-rail="About" aria-labelledby="about-title">
  <div class="about">
    <div class="about__text">
      <header class="module__head">
        <p class="eyebrow"><span class="eyebrow__n">01</span>The question</p>
        <h2 id="about-title" class="module__title">{{ home.question_title }}</h2>
      </header>
      <p class="about__headline">{{ home.headline }}</p>
      <p class="about__positioning">{{ home.positioning }}</p>
      <div class="question">
        {%- for para in home.question %}
        <p>{{ para }}</p>
        {%- endfor %}
      </div>
      {% include metrics-board.html %}
      {%- unless profile.statement_available %}{% include todo.html note="research statement PDF not yet in /files/; set statement_available: true in _data/profile.yml to show the download button" %}{% endunless %}
    </div>
    <aside class="profile-card" aria-label="Profile">
      <img class="profile-card__photo" src="{{ profile.portrait | relative_url }}" alt="{{ profile.portrait_alt }}" width="640" height="640">
      <div class="profile-card__body">
        <p class="profile-card__name">{{ profile.name }}</p>
        <p class="profile-card__role">{{ profile.role }}<br>{{ profile.department }}, {{ profile.institution }}</p>
        <dl class="readouts">
          <div><dt>Advisor</dt><dd>{{ profile.advisor }}</dd></div>
          <div><dt>Ph.D.</dt><dd>Defended {{ profile.phd_defended }}</dd></div>
          <div><dt>Based in</dt><dd>{{ profile.location }}</dd></div>
        </dl>
        <ul class="profile-links" aria-label="Email and research profiles">
          <li><a class="profile-links__email" href="mailto:{{ profile.email }}"><span class="profile-links__icon" aria-hidden="true">✉</span>{{ profile.email }}</a></li>
          {%- for l in profile.links %}
          <li><a href="{{ l.url }}" rel="me">{{ l.name }}<span class="chip__arrow" aria-hidden="true">↗</span></a></li>
          {%- endfor %}
        </ul>
      </div>
    </aside>
  </div>
</section>

<section class="module" id="results" data-rail="Results" aria-labelledby="results-title">
  <header class="module__head head-row">
    <div>
      <p class="eyebrow"><span class="eyebrow__n">02</span>Signals detected</p>
      <h2 id="results-title" class="module__title">Headline results</h2>
    </div>
    <p class="module__lede">One concrete claim per line of work, each with the paper behind it.</p>
  </header>
  <ol class="results">
    {%- for r in home.results %}
    <li class="result-card">
      <p class="result-card__top"><span class="result-card__n">R{{ forloop.index }}</span><span class="result-card__kicker">{{ r.kicker }}</span></p>
      <p class="result-card__claim">{{ r.claim }}</p>
      <p class="result-card__link"><a href="{{ r.url }}">{{ r.link_label }}<span aria-hidden="true"> ↗</span></a></p>
    </li>
    {%- endfor %}
  </ol>
</section>

<section class="module" id="research" data-rail="Research" aria-labelledby="themes-title">
  <header class="module__head head-row">
    <div>
      <p class="eyebrow"><span class="eyebrow__n">03</span>Research</p>
      <h2 id="themes-title" class="module__title">{{ home.themes_title }}</h2>
    </div>
    <p class="module__lede">{{ site.data.research.themes_intro }} <a class="link-arrow" href="{{ '/research/' | relative_url }}">All projects</a></p>
  </header>
  <ol class="themes">
    {%- for t in site.data.research.themes %}
    <li class="theme-card{% if t.planned %} theme-card--planned{% endif %}">
      <div class="theme-card__top">
        <span class="theme-card__glyph" aria-hidden="true">
          {%- case forloop.index -%}
          {%- when 1 -%}<svg viewBox="0 0 48 48"><rect x="9" y="9" width="30" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="24" cy="24" r="4.5" fill="currentColor"/><circle cx="9" cy="9" r="2.6" fill="currentColor" opacity=".45"/><circle cx="39" cy="9" r="2.6" fill="currentColor" opacity=".45"/><circle cx="9" cy="39" r="2.6" fill="currentColor" opacity=".45"/><circle cx="39" cy="39" r="2.6" fill="currentColor" opacity=".45"/><path d="M24 9v-5M24 44v-5M9 24H4M44 24h-5" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/></svg>
          {%- when 2 -%}<svg viewBox="0 0 48 48"><path d="M3 38c6 0 8-24 14-24s8 24 14 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".55"/><path d="M17 38c6 0 8-24 14-24s8 24 14 24" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M27 8v32" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.5 2"/><path d="M3 40h42" stroke="currentColor" stroke-width="1.2" opacity=".5"/></svg>
          {%- when 3 -%}<svg viewBox="0 0 48 48"><g fill="currentColor"><circle cx="8" cy="14" r="3"/><circle cx="8" cy="34" r="3"/><circle cx="24" cy="10" r="3"/><circle cx="24" cy="24" r="3"/><circle cx="24" cy="38" r="3"/></g><path d="M8 14 24 10M8 14l16 14M8 14l16 24M8 34 24 10M8 34l16-10M8 34l16 4" stroke="currentColor" stroke-width="1" opacity=".45"/><path d="M27 24h5" stroke="currentColor" stroke-width="1.2"/><path d="M33 34c2 0 3-16 6-16s4 16 6 16" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
          {%- else -%}<svg viewBox="0 0 48 48"><path d="M7 10h26a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H19l-8 7v-7H7a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10 18h18M10 23h12" stroke="currentColor" stroke-width="1.4" opacity=".6"/><path d="M40 26l1.6 3.4L45 31l-3.4 1.6L40 36l-1.6-3.4L35 31l3.4-1.6z" fill="currentColor"/></svg>
          {%- endcase -%}
        </span>
        <span class="theme-card__n">{{ t.numeral }}</span>
      </div>
      <h3 class="theme-card__title"><a href="{{ t.link | relative_url }}">{{ t.title }}</a></h3>
      <p>{{ t.text }}</p>
    </li>
    {%- endfor %}
  </ol>
</section>

<section class="module lab" id="lab" data-rail="Lab" aria-labelledby="lab-title">
  <header class="module__head head-row">
    <div>
      <p class="eyebrow"><span class="eyebrow__n">04</span>Detectability lab</p>
      <h2 id="lab-title" class="module__title">Same information, different odds</h2>
    </div>
    <p class="module__lede">The KL divergence fixes the <em>expected</em> log-likelihood ratio. It does not fix how often the one data set we have crosses a detection threshold. Move the sliders to see why. This is the simplest case, a known signal in Gaussian noise, from <a href="https://arxiv.org/abs/2610.17186">arXiv:2610.17186</a>.</p>
  </header>
  <div class="lab__grid">
    <figure class="lab__plot">
      <canvas id="labCanvas" aria-hidden="true"></canvas>
      <figcaption class="lab__legend">
        <span class="lab__key lab__key--h0">No signal (H₀)</span>
        <span class="lab__key lab__key--h1">Signal present (H₁)</span>
        <span class="lab__key lab__key--t">Detection threshold</span>
        <span class="lab__axis">log-likelihood ratio, ln Λ</span>
      </figcaption>
    </figure>
    <form class="lab__controls" id="labForm" aria-describedby="lab-note">
      <div class="lab__field">
        <label for="labD">KL divergence <i>D</i></label>
        <output id="labDout" for="labD">4.0</output>
        <input type="range" id="labD" min="0" max="100" step="1" value="60">
      </div>
      <fieldset class="lab__field">
        <legend>False-positive rate per search</legend>
        <div class="seg">
          <label><input type="radio" name="labA" value="0.05"><span>5%</span></label>
          <label><input type="radio" name="labA" value="0.01"><span>1%</span></label>
          <label><input type="radio" name="labA" value="0.00135" checked><span>3σ</span></label>
          <label><input type="radio" name="labA" value="2.87e-7"><span>5σ</span></label>
        </div>
      </fieldset>
      <div class="lab__field">
        <label for="labN">Places searched (look-elsewhere)</label>
        <output id="labNout" for="labN">1</output>
        <input type="range" id="labN" min="0" max="40" step="1" value="0">
      </div>
      <div class="lab__readout" aria-live="polite">
        <p><span>Detection probability</span><strong id="labP">–</strong></p>
        <p><span>Expected ln Λ with signal</span><strong id="labE">–</strong></p>
      </div>
      <p class="lab__note" id="lab-note">Under H₀ and H₁, ln Λ is Gaussian with mean ∓<i>D</i> and variance 2<i>D</i>. The threshold is set by the false-positive rate, made stricter when many independent places are searched. Real searches are more complex. The paper treats general Gaussian models and calibrates them with simulations.</p>
    </form>
  </div>
</section>

<section class="module" id="papers" data-rail="Papers" aria-labelledby="selected-title">
  <header class="module__head head-row">
    <div>
      <p class="eyebrow"><span class="eyebrow__n">05</span>Publications</p>
      <h2 id="selected-title" class="module__title">{{ home.selected_title }}</h2>
    </div>
    <p class="module__lede">Five papers that show the range of the work, each with why it matters and what I did.</p>
  </header>
  <ol class="pubs pubs--compact">
    {%- for i in (1..5) %}
    {%- for p in site.publications %}
    {%- if p.selected == i %}
    {% include pub-card.html pub=p compact=true %}
    {%- endif %}
    {%- endfor %}
    {%- endfor %}
  </ol>
  <p class="section-more"><a href="{{ '/publications/' | relative_url }}">All publications ({% include pub-counts.html %})</a></p>
</section>

<div class="module-row">
  <section class="module" id="software" data-rail="Software" aria-labelledby="software-title">
    <header class="module__head">
      <p class="eyebrow"><span class="eyebrow__n">06</span>Code</p>
      <h2 id="software-title" class="module__title">{{ home.software_title }}</h2>
    </header>
    <ul class="soft-list">
      {%- for s in site.data.software %}
      <li class="soft">
        <p class="soft__top"><a class="soft__name" href="{{ s.url }}">{{ s.name }}<span aria-hidden="true"> ↗</span></a><span class="soft__ver">{{ s.version }}</span></p>
        <p>{{ s.blurb | default: s.description }}</p>
        <p class="soft__meta"><span>{{ s.stack }}</span><span>{{ s.role }}</span></p>
      </li>
      {%- endfor %}
    </ul>
  </section>

  <section class="module" id="news" data-rail="News" aria-labelledby="news-title">
    <header class="module__head">
      <p class="eyebrow"><span class="eyebrow__n">07</span>Log</p>
      <h2 id="news-title" class="module__title">{{ home.news_title }}</h2>
    </header>
    {% include news-list.html limit=home.news_limit %}
    <p class="section-more"><a href="{{ '/news/' | relative_url }}">All news</a></p>
  </section>
</div>

<section class="module module--band" id="collab" aria-labelledby="collab-title">
  <header class="module__head">
    <p class="eyebrow"><span class="eyebrow__n">08</span>Community</p>
    <h2 id="collab-title" class="module__title">Collaborations and service</h2>
  </header>
  <ul class="band-list">
    <li><strong>COMPACT</strong> Collaboration member (cosmic topology).</li>
    <li><strong>LiteBIRD</strong> adjoint member: topology forecasts using E-mode polarization with temperature.</li>
    <li><strong>Mentoring</strong>{% if profile.mentoring.count != "" %} {{ profile.mentoring.count }}{% endif %} undergraduate researchers one-on-one{% if profile.mentoring.since != "" %} since {{ profile.mentoring.since }}{% endif %}. Their paper, <a href="https://arxiv.org/abs/2612.22846">“Can we see the end-of-the-world?”</a>, is on arXiv with me as corresponding author.</li>
    <li><strong>Art Walker Award</strong> for Outstanding Service, CWRU Physics (2026). References available on request.</li>
  </ul>
</section>

</div>

</div>
