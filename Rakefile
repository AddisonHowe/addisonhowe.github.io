require "rubygems"
require "bundler/setup"
require "jekyll"


desc "Build the site on main and push it to deploy-branch"
task :publish do
  unless `git status --porcelain`.strip.empty?
    abort "Working tree is not clean. Commit or stash your changes before publishing."
  end

  sh "git checkout main"
  sh "JEKYLL_ENV=production bundle exec jekyll build"
  sh "git checkout deploy-branch"
  begin
    # Clear the previous deploy so pages removed from the build disappear from the live site.
    sh "git rm -rq . ':!.gitignore'"
    sh "cp -r _site/. . && rm -rf _site/ && touch .nojekyll"
    sh "git add -A"
    message = "Site updated at #{Time.now.utc}"
    sh "git commit -m #{message.inspect}"
    sh "git push"
  ensure
    sh "git checkout main"
  end
end


desc "Preview changes"
task :preview do
  sh "bundle exec jekyll serve"
end
