---
title: "Cats"
layout: default
excerpt: "Meet Cicero and Figaro."
sitemap: false
permalink: /cats/
---

## Meet Cicero and Figaro

<style>
  .row {
    padding: 8px;
  }
  .col-md-4 {
    padding: 8px;
  }
</style>

<div class="row">
{% assign cats = site.static_files | where_exp: "f", "f.path contains 'images/cats'" %}
{% for image in cats %}
  <div class="col-md-4 d-flex align-items-center justify-content-center margin">
  	<a href="{{ site.baseurl }}{{ image.path }}">
  	  <img src="{{ site.baseurl }}{{ image.path }}" alt="Cat photo {{ forloop.index }} of {{ cats.size }}" class="img-fluid" loading="lazy">
  	</a>
  </div>
{% endfor %}
</div>