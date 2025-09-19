# Contributing to Booking System

Thank you for your interest in contributing to the Booking System! This document provides guidelines for contributing to this project.

## Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Test your changes thoroughly
5. Commit your changes: `git commit -m "Add some feature"`
6. Push to the branch: `git push origin feature/your-feature-name`
7. Submit a pull request

## Development Setup

This is a Google Apps Script project, so you'll need:

1. A Google account with access to Google Apps Script
2. Basic familiarity with JavaScript and Google Workspace APIs
3. Optional: [clasp](https://github.com/google/clasp) for local development

### Local Development with clasp (Optional)

If you want to develop locally:

```bash
npm install -g @google/clasp
clasp login
clasp clone [your-script-id]
```

## Code Style Guidelines

- Use clear, descriptive variable and function names
- Add comments for complex logic
- Follow JavaScript ES6+ conventions where possible
- Keep functions focused and single-purpose
- Use consistent indentation (2 spaces)

## Testing

Since this is a Google Apps Script project:

1. Test all functionality in the Apps Script editor
2. Verify OAuth permissions work correctly
3. Test with sample data in Google Sheets
4. Check both success and error scenarios
5. Test the web interface in multiple browsers

## Pull Request Guidelines

- Provide a clear description of the changes
- Include screenshots for UI changes
- Reference any related issues
- Ensure all existing functionality still works
- Update documentation if needed

## Reporting Issues

When reporting issues, please include:

- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Browser/environment information
- Any error messages or screenshots

## Types of Contributions

We welcome contributions including:

- Bug fixes
- Feature enhancements
- Documentation improvements
- Performance optimizations
- UI/UX improvements
- Security improvements

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Focus on the technical merits of contributions

## Questions?

If you have questions about contributing, feel free to open an issue for discussion.

Thank you for contributing!