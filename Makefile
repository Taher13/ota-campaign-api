BASE ?= origin/main
SEC_EVIDENCE ?= $(firstword $(wildcard ../security-remediation/tools/sec-evidence/sec_evidence.py) .sec-evidence-tool/tools/sec-evidence/sec_evidence.py)

.PHONY: install run build test lint docker sec-evidence

node_modules: package.json package-lock.json
	npm ci --no-audit --no-fund
	@touch node_modules

install: node_modules

run: node_modules
	npm run dev

build: node_modules
	npm run build

test: node_modules
	npm test

lint: node_modules
	npm run lint

docker:
	docker build -t ota-campaign-api:local .

sec-evidence:
	@test -f $(SEC_EVIDENCE) || git clone -q --depth 1 https://github.com/Taher13/security-remediation .sec-evidence-tool
	python3 $(SEC_EVIDENCE) --base $(BASE)
