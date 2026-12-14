Copilot Instructions

Project Overview
This repository contains code for a software project that should be maintained with clarity, consistency, and reliability. When contributing code, prioritize readability, maintainability, and alignment with the existing architecture and conventions.

General Guidelines
Follow the existing code style and patterns used in the repository.
Prefer simple, maintainable solutions over overly complex implementations.
Make changes that are scoped to the user’s request.
Avoid unnecessary refactoring unless it is required to complete the task.
Preserve backward compatibility when possible.
Do not introduce breaking changes without clear justification and explanation.

Code Quality
Write clean, readable, and well-structured code.
Use meaningful names for variables, functions, classes, and files.
Avoid duplication where practical; extract reusable logic when appropriate.
Keep functions and modules focused on a single responsibility.
Add comments only when they provide real value; prefer self-documenting code.
Remove dead code, unused variables, and obsolete comments when encountered.

File and Project Structure
Respect the existing directory structure and organization.
Place new files in the most appropriate location based on the repository’s conventions.
Reuse existing utilities, components, helpers, and services before creating new ones.
If a new pattern is introduced, ensure it fits naturally with the rest of the codebase.

Documentation
Update relevant documentation when behavior, APIs, configuration, or usage changes.
Keep README files, inline docs, and examples accurate and concise.
If a task introduces new setup steps or dependencies, document them clearly.

Testing
Add or update tests for new features, bug fixes, and behavior changes when appropriate.
Prefer tests that verify observable behavior rather than implementation details.
Ensure changes do not break existing tests.
If tests cannot be added, explain why and identify any remaining risks.
Error Handling and Reliability
Handle errors explicitly and gracefully.
Validate inputs when necessary.
Avoid silent failures.
Prefer clear error messages that help with debugging and support.
Security and Privacy
Do not hardcode secrets, tokens, credentials, or private keys.
Avoid logging sensitive information.
Use secure defaults and follow established security practices.
Be cautious when handling user input, file paths, environment variables, or external data.

Dependencies
Avoid adding new dependencies unless they provide clear value.
Prefer built-in or already-used libraries when suitable.
If a new dependency is required, explain why it is needed and ensure it is well maintained.

Workflow Expectations
Before making changes, understand the surrounding code and related files.
When modifying existing code, preserve the intent of the original implementation.
For larger tasks, break work into small, logical steps.
If requirements are unclear, ask for clarification rather than guessing.
