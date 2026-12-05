desc "Serve the site locally"
task :preview do
  sh "bundle exec jekyll serve"
end

desc "Build the site as CI does and check internal links"
task :test do
  sh "JEKYLL_ENV=production bundle exec jekyll build"
  sh "bundle exec htmlproofer _site --disable-external --swap-urls '^https\\://addihowe\\.com:'"
end
