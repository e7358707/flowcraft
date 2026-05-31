import asyncio

from settings import settings


run_semaphore = asyncio.Semaphore(settings.MAX_CONCURRENT_RUNS)
