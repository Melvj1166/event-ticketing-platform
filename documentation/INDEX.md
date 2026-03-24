# Documentation Index

Welcome to the Local Event Ticketing System documentation.

## Documentation Overview

| Document | Description |
|-----------|-------------|
| [README.md](README.md) | Project overview, features, and quick start |
| [SETUP.md](SETUP.md) | Installation and setup guide for Docker and local development |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture, components, and data flow |
| [API-EVENT-SERVICE.md](API-EVENT-SERVICE.md) | Event Service API documentation |
| [API-TICKETING-SERVICE.md](API-TICKETING-SERVICE.md) | Ticketing Service API documentation |

## Quick Links

### For Users
- [Quick Start Guide](SETUP.md#quick-start-with-docker) - Get the application running
- [Sample Login Credentials](SETUP.md#sample-credentials)

### For Developers
- [Architecture Overview](ARCHITECTURE.md) - Understand the system design
- [Code Style Guidelines](../AGENTS.md#code-style-guidelines) - Development conventions
- [Testing Guide](SETUP.md#testing) - Running tests

### For API Integration
- [Event Service API](API-EVENT-SERVICE.md) - Event management endpoints
- [Ticketing Service API](API-TICKETING-SERVICE.md) - Booking management endpoints

## Getting Help

If you encounter issues:
1. Check the [Troubleshooting section](SETUP.md#troubleshooting) in SETUP.md
2. Review the Docker logs: `docker-compose logs -f`
3. Check service health: `docker-compose ps`

## Additional Resources

- [GitHub Repository](../.git)
- [Docker Compose Configuration](../docker-compose.yml)
