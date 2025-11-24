#!/usr/bin/env ruby

# Créer un token permanent pour le développement
# Copiez ce fichier dans votre backend et exécutez : rails runner create_permanent_token.rb

puts "🔑 Creating Permanent OAuth Token for Development"
puts "=" * 60

# Trouver ou créer une application OAuth
app = Doorkeeper::Application.find_or_create_by(name: "Smart Village App Development") do |a|
  a.redirect_uri = "urn:ietf:wg:oauth:2.0:oob"
  a.scopes = "public read write"
end

puts "📱 Application OAuth: #{app.name} (ID: #{app.uid})"

# Trouver un utilisateur ou en créer un
user = User.find_by(email: "tim@test.de") || User.first
if user.nil?
  puts "❌ Aucun utilisateur trouvé. Créez d'abord un utilisateur."
  exit 1
end

puts "👤 Utilisateur: #{user.email}"

# Créer un token permanent (sans expiration)
token = Doorkeeper::AccessToken.find_or_create_by(
  application: app,
  resource_owner_id: user.id
) do |t|
  t.expires_in = nil  # Pas d'expiration
  t.scopes = "public read write"
end

puts "✅ Token permanent créé:"
puts "=" * 60
puts "Token: #{token.token}"
puts "=" * 60
puts ""
puts "🎯 Utilisez ce token dans votre app:"
puts "directToken: '#{token.token}'"
puts ""
puts "⏰ Ce token n'expire jamais (développement uniquement)"
puts "🔒 Pour la production, utilisez des tokens avec expiration"






