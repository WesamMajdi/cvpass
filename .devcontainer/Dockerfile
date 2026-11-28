FROM mcr.microsoft.com/devcontainers/php:1-8.3-bookworm

# The base image ships a Yarn apt source with an expired key, which breaks apt-get update.
RUN rm -f /etc/apt/sources.list.d/yarn.list
