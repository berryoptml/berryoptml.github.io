PORT   ?= 8000
REMOTE ?= origin
BRANCH ?= main
MSG    ?= updated website

export REMOTE BRANCH MSG

.DEFAULT_GOAL := help
.PHONY: help preview push

help: ## Show available targets
	@echo "Usage:"
	@echo "  make preview [PORT=8000]          Run local static server"
	@echo "  make push [MSG=\"...\"]             Squash history into 1 commit on GitHub (keeps local history)"
	@echo "    (defaults: REMOTE=$(REMOTE), BRANCH=$(BRANCH), MSG=\"$(MSG)\")"

preview: ## Run local server preview
	@echo "Serving at http://localhost:$(PORT) (Ctrl+C to stop)"
	@python3 -m http.server "$(PORT)"

push: ## Push a single squashed commit to remote while keeping local commit history
	@if [ -n "$$(git status --porcelain)" ]; then \
		echo "Error: working tree has uncommitted changes. Commit them first so they are included."; \
		exit 1; \
	fi
	@squash=$$(git commit-tree "HEAD^{tree}" -m "$$MSG") && \
		git push --force-with-lease "$$REMOTE" "$$squash:refs/heads/$$BRANCH" && \
		echo "Pushed single squashed commit $$(git rev-parse --short "$$squash") to $$REMOTE/$$BRANCH." && \
		echo "Local commit history on $$(git branch --show-current) is untouched."
