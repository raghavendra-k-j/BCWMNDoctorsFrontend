Container queries
What are container queries?
Container queries are a modern CSS feature that let you style something based on the size of a parent element instead of the size of the entire viewport. They let you build components that are a lot more portable and reusable because they can change based on the actual space available for that component.

Basic example
Use the @container class to mark an element as a container, then use variants like @sm and @md to style child elements based on the size of the container:

HTML
<div class="@container">
  <div class="flex flex-col @md:flex-row">
    <!-- ... -->
  </div>
</div>
Just like breakpoint variants, container queries are mobile-first in Tailwind CSS and apply at the target container size and up.

Max-width container queries
Use variants like @max-sm and @max-md to apply a style below a specific container size:

HTML
<div class="@container">
  <div class="flex flex-row @max-md:flex-col">
    <!-- ... -->
  </div>
</div>
Container query ranges
Stack a regular container query variant with a max-width container query variant to target a specific range:

HTML
<div class="@container">
  <div class="flex flex-row @sm:@max-md:flex-col">
    <!-- ... -->
  </div>
</div>
Named containers
For complex designs that use multiple nested containers, you can name containers using @container/{name} and target specific containers with variants like @sm/{name} and @md/{name}:

HTML
<div class="@container/main">
  <!-- ... -->
  <div class="flex flex-row @sm/main:flex-col">
    <!-- ... -->
  </div>
</div>
This makes it possible to style something based on the size of a distant container, rather than just the nearest container.

Using custom container sizes
Use the --container-* theme variables to customize your container sizes:

app.css
@import "tailwindcss";
@theme {
  --container-8xl: 96rem;
}
This adds a new 8xl container query variant that can be used in your markup:

HTML
<div class="@container">
  <div class="flex flex-col @8xl:flex-row">
    <!-- ... -->
  </div>
</div>
Learn more about customizing your theme in the theme documentation.

Using arbitrary values
Use variants like @min-[475px] and @max-[960px] for one-off container query sizes you don't want to add to your theme:

HTML
<div class="@container">
  <div class="flex flex-col @min-[475px]:flex-row">
    <!-- ... -->
  </div>
</div>
Using container query units
Use container query length units like cqw as arbitrary values in other utility classes to reference the container size:

HTML
<div class="@container">
  <div class="w-[50cqw]">
    <!-- ... -->
  </div>
</div>
Container size reference
By default, Tailwind includes container sizes ranging from 16rem (256px) to 80rem (1280px):

Variant	Minimum width	CSS
@3xs	16rem (256px)	@container (width >= 16rem) { … }
@2xs	18rem (288px)	@container (width >= 18rem) { … }
@xs	20rem (320px)	@container (width >= 20rem) { … }
@sm	24rem (384px)	@container (width >= 24rem) { … }
@md	28rem (448px)	@container (width >= 28rem) { … }
@lg	32rem (512px)	@container (width >= 32rem) { … }
@xl	36rem (576px)	@container (width >= 36rem) { … }
@2xl	42rem (672px)	@container (width >= 42rem) { … }
@3xl	48rem (768px)	@container (width >= 48rem) { … }
@4xl	56rem (896px)	@container (width >= 56rem) { … }
@5xl	64rem (1024px)	@container (width >= 64rem) { … }
@6xl	72rem (1152px)	@container (width >= 72rem) { … }
@7xl	80rem (1280px)	@container (width >= 80rem) { … }