"""
Register add-on Blueprints and optional components without modifying the original app.

Usage (opt-in):
  from extensions.register_addons import register_all
  register_all(app)

This will mount the Extended API at /ext (extensions.extended_routes:bp).
No side effects unless explicitly called.
"""

import logging
from flask import Flask

logger = logging.getLogger(__name__)


def register_all(app: Flask) -> None:
    """Register all opt-in add-on blueprints to the given Flask app instance."""
    try:
        from .extended_routes import bp as ext_bp
        app.register_blueprint(ext_bp)
        logger.info("Registered add-on blueprint at /ext")
    except Exception:
        logger.exception("Failed to register extended routes blueprint")

    # Add other optional blueprints (e.g., auth examples) here if desired
    try:
        from auth.example_blueprint import bp as example_bp
        # Not auto-registered to keep JWT optional; uncomment if needed
        # app.register_blueprint(example_bp)
        logger.info("Auth example blueprint available (not registered by default)")
    except Exception:
        # Safe to ignore if auth extras not present
        pass
