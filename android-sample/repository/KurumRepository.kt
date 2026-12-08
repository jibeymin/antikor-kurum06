package com.antikor.kurum06.repository

import com.antikor.kurum06.model.Kurum
import com.antikor.kurum06.network.KurumApiService
import com.antikor.kurum06.network.RetrofitClient

class KurumRepository(
    private val api: KurumApiService = RetrofitClient.api
) {
    suspend fun fetchKurumlar(
        query: String? = null,
        category: String? = null,
        district: String? = null
    ): Result<List<Kurum>> = runCatching {
        api.getKurumlar(
            query = query,
            category = category,
            district = district,
            compact = true
        ).kurumlar
    }

    suspend fun fetchKurumBySlug(slug: String): Result<Kurum> = runCatching {
        api.getKurumDetail(slug)
    }
}
