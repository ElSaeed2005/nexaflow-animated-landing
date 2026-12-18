# JARVIS API — Docker image for Render (free web service, runtime: docker).
# Build context is the repo root; only the backend project is copied in.

# ---- build stage ----
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy just the API project (front-end files are served by GitHub Pages).
COPY backend/NexaFlow.Api/ ./NexaFlow.Api/

RUN dotnet publish NexaFlow.Api/NexaFlow.Api.csproj \
      --configuration Release \
      --output /app/publish

# ---- runtime stage ----
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish ./

# Render injects PORT (usually 10000); Program.cs binds 0.0.0.0:$PORT.
# The default below only applies when running the image outside Render.
ENV ASPNETCORE_ENVIRONMENT=Production \
    PORT=10000
EXPOSE 10000

# AssemblyName in the csproj is Jarvis.Api, so the published dll is Jarvis.Api.dll.
ENTRYPOINT ["dotnet", "Jarvis.Api.dll"]
