import Image from "next/image";
import React, { useEffect, useState } from "react";
import AddReview from "../../components/Gigs/AddReview";
import Reviews from "../../components/Gigs/Reviews";
import { FaStar } from "react-icons/fa";
import { useStateProvider } from "../../context/StateContext";
import { HOST } from "../../utils/constants";
import Link from "next/link";

function Details() {
  const [{ gigData, hasOrdered }] = useStateProvider();
  const [currentImage, setCurrentImage] = useState("");

  useEffect(() => {
    if (gigData) {
      setCurrentImage(gigData.images[0]);
    }
  }, [gigData]);

  const [averageRatings, setAverageRatings] = useState("0");
  useEffect(() => {
    if (gigData && gigData.reviews.length) {
      let avgRating = 0;
      gigData.reviews.forEach(({ rating }) => (avgRating += rating));
      setAverageRatings((avgRating / gigData.reviews.length).toFixed(1));
    }
  }, [gigData]);

  return (
    <>
      {gigData && currentImage !== "" && (
        <div className="flex-grow w-full flex flex-col gap-5">
          <h2 className="text-2xl font-bold text-[#404145] mb-1">
            {gigData.title}
          </h2>
          <div className="flex items-center gap-2">
            <div>
              {gigData.createdBy.profileImage ? (
                <div className="relative h-8 w-8 rounded-full overflow-hidden flex-shrink-0">
                  <Image
                    src={HOST + "/" + gigData.createdBy.profileImage}
                    alt="profile"
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="bg-purple-500 h-10 w-10 flex items-center justify-center rounded-full relative">
                  <span className="text-xl text-white">
                    {gigData.createdBy.email[0].toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            <div className="flex gap-2 items-center">
              <h4 className="text-[#27272a] font-bold">
                {gigData.createdBy.fullName}
              </h4>
              <h6 className="text-[#74767e]">@{gigData.createdBy.username}</h6>
            </div>
            <div className="flex items-center gap-1">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    className={`${
                      Math.ceil(averageRatings) >= star
                        ? "text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-yellow-500">{averageRatings}</span>
              <span className="text-[#27272a]">({gigData.reviews.length})</span>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div className="relative w-full max-w-[500px] aspect-square rounded-2xl overflow-hidden shadow-md border border-gray-100 bg-gray-50 group">
              <Image
                src={HOST + "/uploads/" + currentImage}
                alt="Gig"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 640px) 100vw, 500px"
              />
            </div>
            <div className="flex gap-3 flex-wrap">
              {gigData.images.length > 1 &&
                gigData.images.map((image) => (
                  <div
                    key={image}
                    onClick={() => setCurrentImage(image)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      currentImage === image
                        ? "border-[#F97316] shadow-sm scale-95"
                        : "border-gray-200 hover:border-gray-400 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={HOST + "/uploads/" + image}
                      alt="gig thumbnail"
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                ))}
            </div>
          </div>
          <div>
            <h3 className="text-3xl my-5 font-medium text-[#404145]">
              About this gig
            </h3>
            <div>
              <p>{gigData.description}</p>
            </div>
          </div>
          {/* About the seller */}
          <div className="mb-8">
            <h3 className="text-3xl my-5 font-medium text-[#404145]">
              About the Seller
            </h3>
            <Link href={`/profile/${gigData.createdBy.username}`}>
              <div className="flex gap-4 p-6 border border-gray-200 rounded-2xl hover:shadow-md hover:border-[#F97316]/50 cursor-pointer transition-all duration-300 bg-white">
                <div>
                  {gigData.createdBy.profileImage ? (
                    <div className="relative h-28 w-28 rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0 shadow-sm">
                      <Image
                        src={HOST + "/" + gigData.createdBy.profileImage}
                        alt="profile"
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="bg-purple-500 h-28 w-28 flex items-center justify-center rounded-full border-2 border-gray-200 flex-shrink-0 shadow-sm">
                      <span className="text-4xl text-white font-bold">
                        {gigData.createdBy.email[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 justify-center">
                  <div className="flex gap-2 items-center">
                    <h4 className="font-semibold text-xl text-gray-850 hover:text-[#F97316] transition-colors">
                      {gigData.createdBy.fullName}
                    </h4>
                    <span className="text-[#74767e] text-sm">
                      @{gigData.createdBy.username}
                    </span>
                  </div>
                  {gigData.createdBy.description && (
                    <div className="line-clamp-2 text-sm text-gray-600">
                      <p>{gigData.createdBy.description}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="flex text-yellow-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FaStar
                          key={star}
                          className={`${
                            Math.ceil(gigData.averageRating) >= star
                              ? "text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-yellow-500 font-bold text-sm">
                      {gigData.averageRating}
                    </span>
                    <span className="text-[#74767e] text-sm">
                      ({gigData.totalReviews} reviews)
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
          <Reviews />
          {hasOrdered && <AddReview />}
        </div>
      )}
    </>
  );
}

export default Details;
